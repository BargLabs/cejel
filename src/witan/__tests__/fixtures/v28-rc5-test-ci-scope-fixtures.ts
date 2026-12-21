// goal_cejel_v28_rc5_test_ci_scope_2026-12-19: synthetic repositories for v28's rc.5 corrections.
// Item A: Flutter configuration credit needs a real test in the manifest's own package. Item B: a
// support conftest.py pytest cannot collect leaves the non-hollow test share. Item C: B3 reports
// connected GitHub Actions workflows, with no score credit. Every fixture is synthetic; none is
// modelled on, or copied from, a real repository or workflow file.

import type { V28A1Fixture } from './v28-a1-readings-fixtures.js';

const FLUTTER_PUBSPEC = (name: string, extra = ''): string =>
  `name: ${name}\nenvironment:\n  sdk: ">=3.0.0 <4.0.0"\n\ndependencies:\n  flutter:\n    sdk: flutter\n${extra}\ndev_dependencies:\n  flutter_test:\n    sdk: flutter\n`;
const DART_SOURCE = 'int add(int a, int b) => a + b;\n';
const dartTest = (pkg: string): string =>
  `import 'package:flutter_test/flutter_test.dart';\nimport 'package:${pkg}/main.dart';\n\nvoid main() {\n  test('adds', () {\n    expect(add(1, 2), 3);\n  });\n}\n`;
const LFS_POINTER =
  'version https://git-lfs.github.com/spec/v1\noid sha256:4d7a214614ab2935c943f9e0ff69d22eadbb8f32b1258daaa5e2ca24d17e2393\nsize 1234\n';

/** Item A: Flutter runner-configuration credit. */
export const V28_RC5_ITEM_A_FIXTURES: readonly V28A1Fixture[] = [
  {
    name: 'v28rc5a-flutter-dependency-without-tests',
    files: { 'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'), 'lib/main.dart': DART_SOURCE },
  },
  {
    name: 'v28rc5a-flutter-one-package-real-test',
    files: { 'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'), 'lib/main.dart': DART_SOURCE, 'test/add_test.dart': dartTest('synthetic') },
  },
  {
    // Two related packages: app depends on core by path. Both qualify; one credit.
    name: 'v28rc5a-flutter-two-related-packages',
    files: {
      'packages/core/pubspec.yaml': FLUTTER_PUBSPEC('core'),
      'packages/core/lib/main.dart': DART_SOURCE,
      'packages/core/test/core_test.dart': dartTest('core'),
      'packages/app/pubspec.yaml': FLUTTER_PUBSPEC('app', '  core:\n    path: ../core\n'),
      'packages/app/lib/main.dart': DART_SOURCE,
      'packages/app/test/app_test.dart': dartTest('app'),
    },
  },
  {
    // Two independent packages, each with its own real test; one credit.
    name: 'v28rc5a-flutter-two-independent-packages',
    files: {
      'alpha/pubspec.yaml': FLUTTER_PUBSPEC('alpha'),
      'alpha/lib/main.dart': DART_SOURCE,
      'alpha/test/alpha_test.dart': dartTest('alpha'),
      'beta/pubspec.yaml': FLUTTER_PUBSPEC('beta'),
      'beta/lib/main.dart': DART_SOURCE,
      'beta/test/beta_test.dart': dartTest('beta'),
    },
  },
  {
    // The same manifest committed twice, each copy with the same test; one credit.
    name: 'v28rc5a-flutter-duplicate-manifests',
    files: {
      'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'),
      'lib/main.dart': DART_SOURCE,
      'test/add_test.dart': dartTest('synthetic'),
      'mirror/pubspec.yaml': FLUTTER_PUBSPEC('synthetic'),
      'mirror/lib/main.dart': DART_SOURCE,
      'mirror/test/add_test.dart': dartTest('synthetic'),
    },
  },
  {
    // Manifests only beneath generated, example, template and demo directories: no credit.
    name: 'v28rc5a-flutter-generated-example-template-manifests',
    files: {
      'lib/main.dart': DART_SOURCE,
      'generated/app/pubspec.yaml': FLUTTER_PUBSPEC('gen_app'),
      'generated/app/test/gen_test.dart': dartTest('gen_app'),
      'example/pubspec.yaml': FLUTTER_PUBSPEC('example_app'),
      'example/test/example_test.dart': dartTest('example_app'),
      'templates/starter/pubspec.yaml': FLUTTER_PUBSPEC('starter'),
      'templates/starter/test/starter_test.dart': dartTest('starter'),
      'demo/pubspec.yaml': FLUTTER_PUBSPEC('demo_app'),
      'demo/test/demo_test.dart': dartTest('demo_app'),
    },
  },
  {
    // The root manifest's only test sits inside a nested package with its own pubspec.yaml.
    name: 'v28rc5a-flutter-nested-package-boundary',
    files: {
      'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'),
      'lib/main.dart': DART_SOURCE,
      'test/tool/pubspec.yaml': 'name: tool\ndependencies:\n  path: any\n',
      'test/tool/tool_test.dart': dartTest('tool'),
    },
  },
  {
    name: 'v28rc5a-flutter-skipped-test',
    files: {
      'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'),
      'lib/main.dart': DART_SOURCE,
      'test/add_test.dart':
        "import 'package:flutter_test/flutter_test.dart';\nimport 'package:synthetic/main.dart';\n\nvoid main() {\n  test('adds', () {\n    expect(add(1, 2), 3);\n  }, skip: true);\n}\n",
    },
  },
  {
    name: 'v28rc5a-flutter-comment-only-test',
    files: {
      'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'),
      'lib/main.dart': DART_SOURCE,
      'test/add_test.dart':
        "import 'package:flutter_test/flutter_test.dart';\nimport 'package:synthetic/main.dart';\n\nvoid main() {\n  // test('adds', () {\n  //   expect(add(1, 2), 3);\n  // });\n  /* testWidgets('renders', (tester) async {\n    expect(1, 1);\n  }); */\n}\n",
    },
  },
  {
    name: 'v28rc5a-flutter-scaffold-only-test',
    files: {
      'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'),
      'lib/main.dart': DART_SOURCE,
      'test/add_test.dart':
        "import 'package:flutter_test/flutter_test.dart';\n\nvoid main() {\n  test('placeholder', () {});\n  test('always passes', () {\n    expect(true, isTrue);\n  });\n}\n",
    },
  },
  {
    name: 'v28rc5a-flutter-lfs-pointer-test',
    files: { 'pubspec.yaml': FLUTTER_PUBSPEC('synthetic'), 'lib/main.dart': DART_SOURCE, 'test/add_test.dart': LFS_POINTER },
  },
];

const dotnetTestProject = [
  '<Project Sdk="Microsoft.NET.Sdk">',
  '  <PropertyGroup>',
  '    <TargetFramework>net8.0</TargetFramework>',
  '  </PropertyGroup>',
  '  <ItemGroup>',
  '    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.8.0" />',
  '    <PackageReference Include="xunit" Version="2.6.0" />',
  '  </ItemGroup>',
  '</Project>',
  '',
].join('\n');

/** Item A's controls: other runner kinds keep their credit. */
export const V28_RC5_ITEM_A_CONTROL_FIXTURES: readonly V28A1Fixture[] = [
  {
    name: 'v28rc5a-control-two-dotnet-test-projects',
    files: {
      'src/Synthetic/Synthetic.csproj':
        '<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <TargetFramework>net8.0</TargetFramework>\n  </PropertyGroup>\n</Project>\n',
      'src/Synthetic/Calc.cs': 'namespace Synthetic;\n\npublic static class Calc\n{\n    public static int Add(int a, int b) => a + b;\n}\n',
      'tests/One.Tests/One.Tests.csproj': dotnetTestProject,
      'tests/One.Tests/OneTests.cs':
        'using Xunit;\n\nnamespace One.Tests;\n\npublic class OneTests\n{\n    [Fact]\n    public void Adds() => Assert.Equal(3, Synthetic.Calc.Add(1, 2));\n}\n',
      'tests/Two.Tests/Two.Tests.csproj': dotnetTestProject,
      'tests/Two.Tests/TwoTests.cs':
        'using Xunit;\n\nnamespace Two.Tests;\n\npublic class TwoTests\n{\n    [Fact]\n    public void Adds() => Assert.Equal(4, Synthetic.Calc.Add(2, 2));\n}\n',
    },
  },
  {
    name: 'v28rc5a-control-react-scripts',
    files: {
      'package.json': `${JSON.stringify(
        {
          name: 'synthetic',
          version: '1.0.0',
          private: true,
          scripts: { start: 'react-scripts start', build: 'react-scripts build', test: 'react-scripts test' },
          dependencies: { react: '18.2.0', 'react-scripts': '5.0.1' },
        },
        null,
        2,
      )}\n`,
      'src/App.js': 'export default function App() {\n  return null;\n}\n',
      'src/App.test.js': "import App from './App';\n\ntest('renders nothing', () => {\n  expect(App()).toBe(null);\n});\n",
    },
  },
];

const PY_SOURCE = { 'src/app/__init__.py': '', 'src/app/core.py': 'def add(a, b):\n    return a + b\n' };
const PY_TEST = { 'tests/test_core.py': 'from app.core import add\n\n\ndef test_add():\n    assert add(1, 2) == 3\n' };
const PYPROJECT_PYTEST =
  '[project]\nname = "synthetic"\nversion = "1.0.0"\n\n[tool.pytest.ini_options]\ntestpaths = ["tests"]\n';
// A conftest.py whose fixture asserts: support, which v27 rates hollow.
const SUPPORT_CONFTEST =
  'import pytest\n\n\n@pytest.fixture\ndef numbers():\n    values = [1, 2, 3]\n    assert len(values) == 3\n    return values\n';

/** Item B: support conftest.py and the non-hollow test share. */
export const V28_RC5_ITEM_B_FIXTURES: readonly V28A1Fixture[] = [
  {
    name: 'v28rc5b-asserting-test-and-support-conftest',
    files: { 'pyproject.toml': PYPROJECT_PYTEST, ...PY_SOURCE, ...PY_TEST, 'tests/conftest.py': SUPPORT_CONFTEST },
  },
  {
    name: 'v28rc5b-only-support-conftest',
    files: { 'pyproject.toml': PYPROJECT_PYTEST, ...PY_SOURCE, 'tests/conftest.py': SUPPORT_CONFTEST },
  },
  {
    name: 'v28rc5b-hollow-test-and-support-conftest',
    files: {
      'pyproject.toml': PYPROJECT_PYTEST,
      ...PY_SOURCE,
      'tests/test_placeholder.py': 'def test_placeholder():\n    pass\n',
      'tests/conftest.py': SUPPORT_CONFTEST,
    },
  },
  {
    name: 'v28rc5b-skip-hook-and-support-conftest',
    files: {
      'pyproject.toml': PYPROJECT_PYTEST,
      ...PY_SOURCE,
      ...PY_TEST,
      'tests/conftest.py':
        'import pytest\n\n\ndef pytest_collection_modifyitems(config, items):\n    for item in items:\n        item.add_marker(pytest.mark.skip(reason="off"))\n\n\n@pytest.fixture\ndef numbers():\n    values = [1, 2, 3]\n    assert len(values) == 3\n    return values\n',
    },
  },
  {
    name: 'v28rc5b-python-files-matches-conftest',
    files: {
      'pyproject.toml':
        '[project]\nname = "synthetic"\nversion = "1.0.0"\n\n[tool.pytest.ini_options]\ntestpaths = ["tests"]\npython_files = ["*.py"]\n',
      ...PY_SOURCE,
      ...PY_TEST,
      'tests/conftest.py': SUPPORT_CONFTEST,
    },
  },
  {
    // No pytest configuration in the repository: a run may read one above its root, so the
    // collection settings for conftest.py cannot be established.
    name: 'v28rc5b-unknown-collection-settings',
    files: { ...PY_SOURCE, ...PY_TEST, 'tests/conftest.py': SUPPORT_CONFTEST },
  },
];

const wf = (...lines: string[]): string => `${lines.join('\n')}\n`;

const TESTED_BUILD = wf(
  'name: build',
  'on:',
  '  pull_request:',
  '  push:',
  '    branches: [main]',
  'jobs:',
  '  test:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  '      - uses: actions/checkout@v4',
  '      - run: npm test',
);

const release = (trigger: readonly string[], condition: string | undefined, extraSteps: readonly string[] = []): string =>
  wf(
    'name: release',
    'on:',
    ...trigger,
    'jobs:',
    '  publish:',
    '    runs-on: ubuntu-latest',
    ...(condition === undefined ? [] : [`    if: ${condition}`]),
    '    steps:',
    '      - uses: actions/checkout@v4',
    ...extraSteps,
    '      - run: npm publish',
  );

const AFTER_BUILD = ['  workflow_run:', '    workflows: [build]', '    types: [completed]'];
const SUCCESS = "${{ github.event.workflow_run.conclusion == 'success' }}";
const JS_PACKAGE = {
  'package.json': `${JSON.stringify({ name: 'synthetic', version: '1.0.0', scripts: { test: 'node --test' } }, null, 2)}\n`,
  'src/index.js': 'export const one = 1;\n',
};

/** Item C: connected workflows. */
export const V28_RC5_ITEM_C_FIXTURES: readonly V28A1Fixture[] = [
  {
    name: 'v28rc5c-tested-build-and-success-guarded-release',
    files: { ...JS_PACKAGE, '.github/workflows/build.yml': TESTED_BUILD, '.github/workflows/release.yml': release(AFTER_BUILD, SUCCESS) },
  },
  {
    name: 'v28rc5c-completed-without-success-guard',
    files: { ...JS_PACKAGE, '.github/workflows/build.yml': TESTED_BUILD, '.github/workflows/release.yml': release(AFTER_BUILD, undefined) },
  },
  {
    name: 'v28rc5c-failed-or-cancelled-upstream',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release(AFTER_BUILD, "github.event.workflow_run.conclusion != 'failure'"),
    },
  },
  {
    name: 'v28rc5c-manual-bypass',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release([...AFTER_BUILD, '  workflow_dispatch:'], undefined),
    },
  },
  {
    name: 'v28rc5c-guarded-automatic-and-manual',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release([...AFTER_BUILD, '  workflow_dispatch:'], SUCCESS),
    },
  },
  {
    // A positive success term inside an `||` does not make the whole condition require success.
    name: 'v28rc5c-or-branch-condition',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release(
        [...AFTER_BUILD, '  workflow_dispatch:'],
        "${{ github.event_name == 'workflow_dispatch' || github.event.workflow_run.conclusion == 'success' }}",
      ),
    },
  },
  {
    name: 'v28rc5c-ambiguous-name',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/build-copy.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release(AFTER_BUILD, SUCCESS),
    },
  },
  {
    name: 'v28rc5c-missing-and-dynamic-names',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release(
        ['  workflow_run:', '    workflows: [verify, "${{ vars.UPSTREAM }}"]', '    types: [completed]'],
        SUCCESS,
      ),
    },
  },
  {
    name: 'v28rc5c-local-workflow-call',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/ci.yml': wf(
        'name: ci',
        'on: [pull_request]',
        'jobs:',
        '  tests:',
        '    uses: ./.github/workflows/reusable-tests.yml',
        '  missing:',
        '    uses: ./.github/workflows/not-tracked.yml',
      ),
      '.github/workflows/reusable-tests.yml': wf(
        'name: reusable tests',
        'on:',
        '  workflow_call:',
        'jobs:',
        '  test:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v4',
        '      - run: npm test',
      ),
    },
  },
  {
    name: 'v28rc5c-workflow-run-cycle',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/first.yml': wf(
        'name: first',
        'on:',
        '  pull_request:',
        '  workflow_run:',
        '    workflows: [second]',
        '    types: [completed]',
        'jobs:',
        '  test:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - run: npm test',
      ),
      '.github/workflows/second.yml': wf(
        'name: second',
        'on:',
        '  workflow_run:',
        '    workflows: [first]',
        '    types: [completed]',
        'jobs:',
        '  test:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - run: npm test',
      ),
    },
  },
  {
    name: 'v28rc5c-unreadable-upstream',
    files: { ...JS_PACKAGE, '.github/workflows/build.yml': LFS_POINTER, '.github/workflows/release.yml': release(AFTER_BUILD, SUCCESS) },
  },
  {
    name: 'v28rc5c-cache-restored-artifacts',
    files: {
      ...JS_PACKAGE,
      '.github/workflows/build.yml': TESTED_BUILD,
      '.github/workflows/release.yml': release(AFTER_BUILD, SUCCESS, [
        '      - uses: actions/download-artifact@v4',
        '        with:',
        '          name: dist',
        '          run-id: ${{ github.event.workflow_run.id }}',
        '      - uses: actions/cache/restore@v4',
        '        with:',
        '          path: dist',
        '          key: dist-${{ github.event.workflow_run.head_sha }}',
      ]),
    },
  },
];

export const V28_RC5_FIXTURES: readonly V28A1Fixture[] = [
  ...V28_RC5_ITEM_A_FIXTURES,
  ...V28_RC5_ITEM_A_CONTROL_FIXTURES,
  ...V28_RC5_ITEM_B_FIXTURES,
  ...V28_RC5_ITEM_C_FIXTURES,
];
