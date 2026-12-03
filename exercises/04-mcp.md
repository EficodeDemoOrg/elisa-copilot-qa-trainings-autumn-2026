# 🔗 4. MCP Exercises

In these exercises, you will:

- Configure Atlassian MCP (if it's not alrady configured)
- Get familiar with Atlassian MCP server functionality
- Build agentic QA workflows based on the Atlassian MCP server capabilities

## 🔌 Exercise 4.1: Configure Atlassian MCP

If you haven't already configured Atlassian MCP, follow Elisa's setup instructions. The local server should be discoverable through Elisa's MCP registry in VS Code: open Copilot Chat and select **Customizations** > **MCP Servers** > **Browse**.

## 🎫 Exercise 4.2: First test using Atlassian MCP (fetch a ticket)

Fetch an existing Jira issue in Copilot Chat using Atlassian MCP without modifying it.

1. After completing Exercise 4.1, pick a Jira ticket you can access and copy its issue key.
1. Start a new Copilot Chat in VS Code. Replace `PROJECT-123` with your issue key and send this prompt:

   ```text
   Use the Atlassian MCP server to fetch Jira issue PROJECT-123. Show its key, summary, status, and link. Do not modify the issue.
   ```

1. Expand the tool call in chat to confirm Copilot used Atlassian MCP. Open the returned link and check that the key, summary, and status match what you see in Jira.

## 🎯 Exercise 4.3: Agent Skill: My top priority issues

Build a skill that lists your highest-priority unresolved issues in a Jira project.

1. Create `.github/skills/my-top-priority-issues/SKILL.md`. Add `name`, `description`, and `argument-hint: Jira project key (e.g. PROJECT)` to its YAML frontmatter.
1. Design the skill body to meet the following requirements. Use Copilot to help you implement it if needed.
   - Accept a Jira project key from the slash command. Ask for it before searching if it's missing.
   - Use Atlassian MCP to find up to five unresolved issues assigned to the signed-in user in that project, highest priority first.
   - Show each issue's key, summary, priority, and link.
   - Do not modify Jira issues.
1. In Copilot Chat, select `/my-top-priority-issues` and check that the argument hint appears. Run `/my-top-priority-issues PROJECT` with a real project key and compare the results with Jira.
1. Run `/my-top-priority-issues` without a key and confirm the skill asks for one.

## 🏗️ Exercise 4.4: Agent Skill: Maintain an architecture page in Confluence

Build a skill that documents the Team Skills Matrix app in your personal Confluence space.

1. Create `.github/skills/publish-app-architecture/SKILL.md` with `name` and `description` in its YAML frontmatter.
1. Give the skill these requirements. Note: these are only guidelines: don't use them as-is, but create instead a skill body that adheres to these requirements.
   - Explore the repository and draft a short architecture overview without including secrets or local data.
   - Use Atlassian MCP to find the user's personal Confluence space and decide whether to create or update the architecture page. If no writable personal space is found, stop at the draft.
   - Preview the draft and its destination. Publish only after explicit approval, then share the page link.
1. Run `/publish-app-architecture` without arguments. Review the draft, try declining approval, and verify that approved reruns update the same page rather than creating duplicates.

## 🐛 Exercise 4.5: Agent Skill: Create a bug ticket based on a failing test case

Build a skill that runs a test in one of your projects and files a Jira bug for a failure only after you approve the draft.

> [!NOTE]
> Only approve ticket creation in a Jira project where you can safely create practice tickets. If you don't have one, stop after reviewing the draft.

1. Open a project repository you work on and find its command for running a single test, such as a Robot Framework test.
1. Create `.github/skills/report-test-failure/SKILL.md` with `name` and `description` in the YAML frontmatter.
1. Create the skill body with the following requirements:
   - Accept a test case and a Jira project key. Ask for any missing input.
   - Run the selected test with the project's existing test command.
   - If the test passes or cannot run, report the outcome and stop.
   - If the test fails, summarize the failure and ask whether to draft a Jira bug.
   - If the user agrees, show the draft in Copilot Chat: project, summary, reproduction steps, expected and actual results, and relevant evidence without secrets.
   - Create a `Bug` via Atlassian MCP only after the user explicitly approves the draft.
   - Return the new issue's key and link.
1. Run `/report-test-failure` with a passing test and a known failing test. Verify that neither declining the offer nor declining the draft creates an issue.
1. If you have permission to create a practice bug, approve a draft and verify that the Jira issue matches it. Otherwise, stop at the draft.

## 🧪 Exercise 4.6: Custom agent: RF Test Planner for a feature

Create a custom agent that turns Jira acceptance criteria into Robot Framework test cases.

1. In this exercise, use a software project you write tests for that has a Jira project. Pick an issue from that Jira project for a feature you can test locally.
1. Create `.github/agents/rf-test-planner.agent.md` with `name: RF Test Planner` and a `description` in the YAML frontmatter.
1. Create the body of the custom agent (possibly using Copilot for help in writing) including the following requirements in it:
   - Read the Jira issue key from the chat message, for example `Plan Robot Framework tests for PROJECT-123`. If the message has no key, ask for one before searching Jira.
   - Use Atlassian MCP to fetch that issue by its exact key and read any linked issues relevant to the feature. If the issue cannot be retrieved, report the error and stop. Call out missing or unclear acceptance criteria rather than guessing.
   - Compare the criteria with existing tests. Propose a short, prioritized plan that maps each new scenario to a Jira issue key, an acceptance criterion, and an expected result.
   - Wait for explicit approval before editing. Implement only the approved tests, reusing existing keywords where practical and following the project's Robot Framework conventions.
1. Add `tools: []` to the agent's YAML frontmatter. In VS Code, click **Configure Tools** above the `tools` field to choose which tools the agent can use.
   1. Think through what the agent needs to do: fetch Jira issues, inspect existing tests, edit approved tests, and run them locally. Which tools does it need for each step?
   1. Select at least the Atlassian MCP tools needed to read the Jira issue and its relevant linked issues.
1. Select the agent in Copilot Chat and give it the issue key. Check that the expanded tool call shows an Atlassian MCP fetch, the plan matches the issue, and no files changed during planning.
1. Approve one scenario. Review the diff, ask the agent to run the new test locally, and confirm the result and which acceptance criterion it verifies.

## 🐞 Exercise 4.7: Custom agent: Bug Resolver

Create a custom agent that reproduces a Jira bug, adds a Robot Framework regression test, and verifies a fix.

1. Pick a Jira bug for a small UI behavior you can reproduce locally in a project that uses Robot Framework. Work on a feature branch.
1. Create `.github/agents/bug-resolver.agent.md` with `name: Bug Resolver` and a `description` in the YAML frontmatter.
1. Design the agent body to meet these requirements. Use Copilot to help you write it if needed.
   - Accept a Jira issue key, for example `Resolve bug PROJECT-123`. Ask for the key if it's missing.
   - Fetch the issue by its exact key using Atlassian MCP. If the fetch fails, report the error and stop.
   - Reproduce the bug locally using e.g. Browser Tools or Playwright MCP. Report the expected and actual behavior, and stop if you cannot reproduce the bug.
   - Add a focused Robot Framework regression test using the project's conventions. Run it before changing the app and confirm it fails for the reported behavior.
   - Show the test and its failure. Wait for explicit approval from user before editing the app.
   - Make a targeted fix, rerun the same test, and show the diff and test result for review.
   - If the test passes, show the proposed pull request title and description and the planned Jira status change in Copilot Chat.
   - Wait for explicit approval before opening the pull request or changing Jira. If approved, open the pull request, then use Atlassian MCP to link it to the Jira issue and apply the agreed status change.
1. Add `tools: []` to the YAML frontmatter and use **Configure Tools** in VS Code. Choose tools for reading the Jira issue, reproducing the bug, editing files, and running tests. Add Jira write and GitHub tools only if you'll try the publishing step.
1. Select **Bug Resolver** in Copilot Chat and give it the issue key. Expand the tool call to confirm it used Atlassian MCP, and check that it pauses after showing the failing test.
1. Approve the fix and check that the same test passes. Decline publishing and verify that no pull request was opened and Jira was unchanged. Try publishing only if you have permission to make those changes.
