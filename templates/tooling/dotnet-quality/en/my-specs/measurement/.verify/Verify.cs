#:property PublishAot=false
#:property ManagePackageVersionsCentrally=false
#:package Microsoft.CodeAnalysis.CSharp@5.0.0

using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

const int CriterionLimit = 15;

string[] available = ["spec-limits", "test-traceability", "test-naming", "test-isolation"];
string[] checks;
if (args.Length == 0)
{
    checks = available;
}
else if (args is ["--approved"])
{
    try
    {
        checks = ReadApprovedChecks(available);
    }
    catch (Exception error) when (error is InvalidDataException or JsonException)
    {
        Console.Error.WriteLine(error.Message);
        return 2;
    }
}
else if (args is [var check] && available.Contains(check))
{
    checks = [check];
}
else
{
    Console.Error.WriteLine("Use no arguments for all checks, --approved for approved checks, or one check name.");
    return 2;
}

var findings = checks.ToDictionary(check => check, _ => new List<string>());
findings.TryGetValue("test-traceability", out var traceability);
findings.TryGetValue("test-naming", out var naming);
findings.TryGetValue("test-isolation", out var isolation);

var specs = findings.ContainsKey("spec-limits") || traceability is not null ? ReadSpecs() : null;
if (findings.TryGetValue("spec-limits", out var specLimits))
    CheckSpecLimits(specs!, specLimits);

if (traceability is not null || naming is not null || isolation is not null)
    CheckCSharpSources(specs, traceability, naming, isolation);

if (findings.Count == 0)
    Console.WriteLine("No approved dotnet-quality checks.");

foreach (var (checkName, errors) in findings)
{
    foreach (var error in errors)
        Console.Error.WriteLine($"{checkName}: {error}");

    Console.WriteLine(errors.Count == 0 ? $"{checkName}: passed." : $"{checkName}: {errors.Count} violation(s).");
}
return findings.Values.Any(errors => errors.Count > 0) ? 1 : 0;

static string Workspace() => new[] { "my-specs", "minhas-specs" }
    .Single(path => Directory.Exists(Path.Combine(path, "specs")));

static string[] ReadApprovedChecks(string[] available)
{
    var workspace = Workspace();
    var folders = workspace == "my-specs"
        ? new[] { "general-guidelines", "coding-practices", "architecture" }
        : new[] { "orientacoes-gerais", "praticas-de-codigo", "arquitetura" };

    var approved = new HashSet<string>();
    foreach (var folder in folders.Select(folder => Path.Combine(workspace, folder)).Where(Directory.Exists))
    {
        foreach (var path in Directory.EnumerateFiles(folder, "*.md", SearchOption.AllDirectories))
        {
            var content = File.ReadAllText(path);
            if (!Regex.IsMatch(content, @"^Status:[ \t]*(Approved|Aprovado)[ \t]*\r?$", RegexOptions.Multiline))
                continue;

            var block = Regex.Match(content, @"^\x60{3}json[ \t]+myspec[ \t]*\r?\n([\s\S]*?)^\x60{3}[ \t]*\r?$",
                RegexOptions.Multiline);
            if (!block.Success)
                continue;

            using var contract = JsonDocument.Parse(block.Groups[1].Value);
            var root = contract.RootElement;
            if (root.ValueKind != JsonValueKind.Object ||
                !root.TryGetProperty("kind", out var kind) || kind.ValueKind != JsonValueKind.String || !kind.ValueEquals("verify") ||
                !root.TryGetProperty("label", out var label) || label.ValueKind != JsonValueKind.String ||
                label.GetString()?.Trim() != "dotnet-quality-rules")
                continue;

            if (!root.TryGetProperty("dotnetQualityCheck", out var check) ||
                check.ValueKind != JsonValueKind.String || check.GetString() is not { } name || !available.Contains(name))
                throw new InvalidDataException($"{path}: dotnetQualityCheck must identify one of {string.Join(", ", available)}.");

            approved.Add(name);
        }
    }
    return available.Where(approved.Contains).ToArray();
}

static void CheckCSharpSources(
    Dictionary<string, Spec>? specs, List<string>? traceability, List<string>? naming, List<string>? isolation)
{
    foreach (var (path, syntax) in ReadCSharpSources())
    {
        if (isolation is not null)
        {
            foreach (var attribute in syntax.AttributeLists
                .Where(list => list.Target?.Identifier.ValueText == "assembly")
                .SelectMany(list => list.Attributes))
            {
                if (AttributeName(attribute) == "InternalsVisibleTo")
                    isolation.Add($"{Location(path, attribute)}: declare InternalsVisibleTo in the owning .csproj.");
            }
        }

        if (traceability is null && naming is null)
            continue;

        foreach (var method in syntax.DescendantNodes().OfType<MethodDeclarationSyntax>())
        {
            var attributes = method.AttributeLists.SelectMany(list => list.Attributes).ToArray();
            if (!attributes.Any(attribute => AttributeName(attribute) is
                    "Fact" or "Theory" or "Test" or "TestCase" or "TestCaseSource" or "TestMethod" or "DataTestMethod"))
                continue;

            var enclosingAttributes = method.Ancestors().OfType<TypeDeclarationSyntax>()
                .SelectMany(type => type.AttributeLists).SelectMany(list => list.Attributes);
            var allAttributes = attributes.Concat(enclosingAttributes).ToArray();
            if (allAttributes.Any(IsArchitectureCategory))
                continue;

            var location = Location(path, method);
            if (traceability is not null)
                CheckTraceability(method, allAttributes, specs!, location, traceability);
            if (naming is not null)
                CheckNaming(method, attributes, location, naming);
        }
    }
}

static Dictionary<string, Spec> ReadSpecs()
{
    var specsRoot = Path.Combine(Workspace(), "specs");
    var historical = ReadHistoricalSpecs(specsRoot);
    var specs = new Dictionary<string, Spec>(StringComparer.Ordinal);
    foreach (var folder in Directory.EnumerateDirectories(specsRoot).OrderBy(path => path, StringComparer.Ordinal))
    {
        var id = Path.GetFileName(folder);
        var path = Path.Combine(folder, "spec.md");
        if (!File.Exists(path))
            continue;

        var criteria = new List<string>();
        var dependencies = new List<string>();
        string? fence = null;
        var inDependencies = false;
        foreach (var line in File.ReadLines(path))
        {
            var marker = Regex.Match(line, @"^ {0,3}(?<fence>\x60{3,}|~{3,})");
            if (marker.Success)
            {
                var token = marker.Groups["fence"].Value;
                if (fence is null)
                    fence = token;
                else if (token[0] == fence[0] && token.Length >= fence.Length &&
                    string.IsNullOrWhiteSpace(line[(marker.Index + marker.Length)..]))
                    fence = null;
                continue;
            }
            if (fence is not null)
                continue;

            if (Regex.IsMatch(line, @"^#{1,2}\s"))
                inDependencies = Regex.IsMatch(line, @"^##\s+(Dependencies|Dependências)\s*#*\s*$", RegexOptions.IgnoreCase);

            var criterion = Regex.Match(line, @"^###\s+((?:AC|CA|PERF)-\d+)\b");
            if (criterion.Success)
                criteria.Add(criterion.Groups[1].Value);

            if (!inDependencies)
                continue;

            var dependency = Regex.Match(line, @"^\s*(?:[-*+]|\d+\.)\s+\x60?(\d+-[\p{L}\p{N}_][\p{L}\p{N}_-]*)");
            if (dependency.Success)
                dependencies.Add(dependency.Groups[1].Value);
        }
        specs.Add(id, new Spec(path, criteria, dependencies, historical.Contains(id)));
    }
    return specs;
}

static HashSet<string> ReadHistoricalSpecs(string root)
{
    var historical = new HashSet<string>(StringComparer.Ordinal);
    foreach (var (file, entries, idKey, statusKey) in new[]
    {
        ("manifest.json", "specs", "id", "status"),
        ("manifesto.json", "especificacoes", "identificador", "situacao"),
    })
    {
        var path = Path.Combine(root, file);
        if (!File.Exists(path))
            continue;

        using var manifest = JsonDocument.Parse(File.ReadAllText(path));
        foreach (var spec in manifest.RootElement.GetProperty(entries).EnumerateArray())
        {
            if (spec.GetProperty(statusKey).GetString() is "finished" or "discarded" or "finalizada" or "descartada")
                historical.Add(spec.GetProperty(idKey).GetString()!);
        }
        break;
    }
    return historical;
}

static void CheckSpecLimits(Dictionary<string, Spec> specs, List<string> errors)
{
    foreach (var (id, spec) in specs)
    {
        if (spec.Historical)
            continue;

        if (spec.Criteria.Count > CriterionLimit)
            errors.Add($"{spec.Path}: {spec.Criteria.Count} acceptance criteria (limit {CriterionLimit}).");

        foreach (var group in spec.Criteria.GroupBy(criterion => criterion).Where(group => group.Count() > 1))
            errors.Add($"{spec.Path}: duplicate acceptance criterion {group.Key}.");

        foreach (var dependency in spec.Dependencies.Distinct())
        {
            if (!specs.ContainsKey(dependency))
                errors.Add($"{spec.Path}: missing prerequisite {dependency}.");
            else if (SpecNumber(id) is { } number && SpecNumber(dependency) >= number)
                errors.Add($"{spec.Path}: prerequisite {dependency} must have a lower spec number than {id}.");
        }
    }
}

static int? SpecNumber(string id) =>
    int.TryParse(id.Split('-', 2)[0], out var number) ? number : null;

static IEnumerable<(string Path, CompilationUnitSyntax Syntax)> ReadCSharpSources()
{
    using var git = Process.Start(new ProcessStartInfo("git", "ls-files --cached --others --exclude-standard -z -- *.cs")
    {
        UseShellExecute = false,
        RedirectStandardOutput = true,
        StandardOutputEncoding = Encoding.UTF8,
    }) ?? throw new InvalidOperationException("Could not run git ls-files.");

    var paths = git.StandardOutput.ReadToEnd();
    git.WaitForExit();
    if (git.ExitCode != 0)
        throw new InvalidOperationException("Could not list C# files with git ls-files.");

    foreach (var path in paths.Split('\0', StringSplitOptions.RemoveEmptyEntries).Distinct())
    {
        if (!File.Exists(path) || path.Split('/').Any(part => part is "bin" or "obj") ||
            Regex.IsMatch(path, @"\.(g|g\.i|Designer|generated)\.cs$", RegexOptions.IgnoreCase))
            continue;

        var source = File.ReadAllText(path);
        if (Regex.IsMatch(source, @"\A\s*//\s*<auto-generated\b", RegexOptions.IgnoreCase))
            continue;

        yield return (path, CSharpSyntaxTree.ParseText(source).GetCompilationUnitRoot());
    }
}

static string AttributeName(AttributeSyntax attribute)
{
    var name = attribute.Name switch
    {
        QualifiedNameSyntax qualified => qualified.Right.Identifier.ValueText,
        AliasQualifiedNameSyntax alias => alias.Name.Identifier.ValueText,
        SimpleNameSyntax simple => simple.Identifier.ValueText,
        _ => attribute.Name.ToString(),
    };
    return name.EndsWith("Attribute", StringComparison.Ordinal) ? name[..^"Attribute".Length] : name;
}

static string? StringArgument(AttributeSyntax attribute, int index) =>
    attribute.ArgumentList is { } list && list.Arguments.Count > index &&
    list.Arguments[index].Expression is LiteralExpressionSyntax literal && literal.IsKind(SyntaxKind.StringLiteralExpression)
        ? literal.Token.ValueText
        : null;

static bool IsArchitectureCategory(AttributeSyntax attribute) => AttributeName(attribute) switch
{
    "Trait" or "Property" or "TestProperty" =>
        StringArgument(attribute, 0) == "Category" && StringArgument(attribute, 1) == "Architecture",
    "Category" or "TestCategory" => StringArgument(attribute, 0) == "Architecture",
    _ => false,
};

static string Location(string path, SyntaxNode node) =>
    $"{path}:{node.GetLocation().GetLineSpan().StartLinePosition.Line + 1}";

static void CheckTraceability(
    MethodDeclarationSyntax method, AttributeSyntax[] attributes, Dictionary<string, Spec> specs,
    string location, List<string> errors)
{
    var entries = new List<string>();
    foreach (var attribute in attributes)
    {
        if (AttributeName(attribute) is not ("Trait" or "TestProperty" or "Property") ||
            StringArgument(attribute, 0) != "SpecAC")
            continue;

        if (StringArgument(attribute, 1) is { } value)
            entries.Add(value);
        else
            errors.Add($"{location}: use a literal SpecAC value.");
    }

    foreach (var trivia in method.DescendantTrivia().Where(trivia =>
        trivia.Span.End <= method.Identifier.SpanStart && trivia.IsKind(SyntaxKind.SingleLineCommentTrivia)))
    {
        var match = Regex.Match(trivia.ToString(), @"^//\s*SpecAC:\s*(.*)$");
        if (match.Success)
            entries.Add(match.Groups[1].Value.Trim());
    }

    if (entries.Count == 0)
        errors.Add($"{location}: {method.Identifier.ValueText} requires a SpecAC entry.");

    foreach (var entry in entries.Distinct())
    {
        var parts = entry.Split('/');
        if (parts.Length != 2 || !specs.TryGetValue(parts[0], out var spec) || !spec.Criteria.Contains(parts[1]))
            errors.Add($"{location}: SpecAC '{entry}' must resolve to <spec-folder>/<criterion-id>.");
    }
}

static void CheckNaming(MethodDeclarationSyntax method, AttributeSyntax[] attributes, string location, List<string> errors)
{
    var name = method.Identifier.ValueText;
    if (!Regex.IsMatch(name, @"^[^_]+_[^_]+_[^_]+$"))
        errors.Add($"{location}: {name} must use Method_Condition_Result.");

    foreach (var attribute in attributes.Where(attribute => AttributeName(attribute) == "MemberData"))
    {
        var arguments = attribute.ArgumentList?.Arguments ?? default;
        var member = arguments.FirstOrDefault()?.Expression;
        var provider = arguments.FirstOrDefault(argument => argument.NameEquals?.Name.Identifier.ValueText == "MemberType");
        if (member is not InvocationExpressionSyntax invocation ||
            invocation.Expression is not IdentifierNameSyntax identifier || identifier.Identifier.ValueText != "nameof" ||
            invocation.ArgumentList.Arguments.Count != 1 ||
            !invocation.ArgumentList.Arguments[0].Expression.ToString().EndsWith("TestData", StringComparison.Ordinal) ||
            provider?.Expression is not TypeOfExpressionSyntax)
            errors.Add($"{location}: MemberData must use nameof(...TestData) and MemberType = typeof(...).");
    }
}

record Spec(string Path, List<string> Criteria, List<string> Dependencies, bool Historical);
