---
tags:
  - mcp
difficulty: 2
time: 30
harness: github-copilot
description: >-
  Connect a hosted MCP server to Microsoft Copilot Studio, use its tools,
  and explore interactive MCP Apps with the Zava Insurance sample.
badge: ../assets/undercover-ui.png
products: [copilot-studio]
industries:
  - financial-services
created-date: 2026-02-20
last-edited-date: 2026-12-03
---
# 🤖 Explore MCP Apps in Copilot Studio {#microsoft-copilot-studio-mcp}

<mission-meta />

<!-- markdownlint-disable-next-line MD033 -->
<p align="center"><img src="../assets/undercover-ui.png" alt="Undercover UI badge" width="220" /></p>

Welcome, agent. Your mission, should you choose to accept it, is **Operation Undercover UI**: connect **Microsoft Copilot Studio** to the **Zava Insurance MCP server**. First, use MCP tools to retrieve claim information. Then explore **MCP Apps (preview in Copilot Studio)** to work with interactive views inside the conversation.

You'll use a hosted sample server, so you can focus on the agent experience without deploying infrastructure. The same server supplies ordinary data tools and tools that display an app.

> [!IMPORTANT] This mission uses the Microsoft Copilot harness
> Create your agent in the **Microsoft Copilot harness experience** in Copilot Studio. This site uses the earlier **GitHub Copilot** label for this harness in mission metadata. See the [current harness overview](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/overview) for the latest terminology.

## 🎯 Mission objectives {#mission-objectives}

In this mission, you'll learn:

1. How MCP exposes tools for a Copilot Studio agent to discover and call.
1. How to connect a hosted MCP server and request a text-based claim summary.
1. How MCP Apps extend tool results with an interactive interface.
1. How to test an interactive app and publish the agent to Microsoft 365 Copilot.

## ⚙️ Prerequisites {#prerequisites}

- A [Microsoft Copilot Studio](https://copilotstudio.microsoft.com/) account and environment where you can create agents powered by the **Microsoft Copilot harness**.
- Permission to add an external MCP server and create its required connection, subject to your organization's policies.
- Access to **MCP Apps (preview)** in Copilot Studio preview chat.
- Access to [Microsoft 365 Copilot](https://m365.cloud.microsoft/chat) and permission to publish and use agents there.

You don't need a local copy of the server or your own Azure subscription for this hosted walkthrough. We've got you covered!

> [!WARNING] Shared demo data
> Use only synthetic sample data. Don't enter customer information, credentials, or confidential content. The sample includes write tools, but this mission uses read-only exercises. Don't approve claims, create inspections, or change records on the shared server.

<!-- Separate adjacent callouts. -->

> [!IMPORTANT] Microsoft Copilot harness billing
> This mission uses the **Microsoft Copilot harness in Microsoft Copilot Studio**, which uses usage-based billing. Building, testing in Preview, evaluating, and using the agent might consume **Copilot Credits**. Review the [Copilot Credits billing overview](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/billing-credit-overview) before you begin.

## ❓ What is MCP? {#what-is-mcp}

[Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) standardizes how an AI application connects to tools and context. An MCP server describes its available tools, including their purpose and inputs. The agent can use those descriptions to choose a tool when responding to a request.

Think of the server as an insurance service desk with a published menu. The agent reads the menu, selects the service, and supplies the required details. A claim-summary tool returns information; the agent uses that result to answer you.

Connecting a server doesn't authorize every operation it offers. Connections, authentication, permissions, and your organization's policies still apply. In this mission, stay with read-only claim and contractor information.

### MCP and connectors {#mcp-vs-connectors}

MCP and connectors aren't competing choices. Copilot Studio uses connector infrastructure for MCP integrations, bringing connections and organizational governance into the setup. Follow the [MCP server connection guidance](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/tools-add-mcp-server) for the current experience.

## 🎯 The Zava Insurance scenario {#the-zava-insurance-scenario}

Zava Insurance needs an agent that helps claims staff inspect sample claims without switching between several screens. You'll begin with a text summary, then add a visual way to explore claims and contractors in the same conversation.

The [Zava Insurance Node sample](https://github.com/microsoft/mcp-interactiveUI-samples/tree/main/mcp-apps/zava-insurance/node) provides both tool types:

| Tool | Purpose | Experience |
| --- | --- | --- |
| `get-claim-summary` | Retrieve key details for a claim | Text result for the agent to summarize |
| `show-claims-dashboard` | Display claims, filters, and summary metrics | Interactive dashboard |
| `show-claim-detail` | Display a claim and its related information | Interactive detail view |
| `show-contractors` | Display contractors with optional filters | Interactive contractor list |

These names come from the sample source. Review the connected server's tool catalog before testing; the hosted version might expose a different set of tools.

## 🧪 Lab 1: Connect the server and use MCP tools {#lab-1-connect-and-use-tools}

Start with a data tool. Establish that the connection and tool invocation work before introducing interactive rendering.

### Lab 1.1: Create the Zava agent {#lab-11-create-the-zava-agent}

1. Open [Copilot Studio](https://copilotstudio.microsoft.com/) and select the environment for this mission.
1. Select **Agents** 1️⃣ to open the agent creation experience, then select **New agent** 2️⃣.

    ![Screenshot of Copilot Studio showing the Agents and New agent options.](./assets/zava-mcp-apps/1-create-agent.png)

1. Name the agent `Zava Insurance Assistant` 1️⃣.
1. Add the following agent instructions 2️⃣:

    ```text
    Help users explore Zava Insurance sample claims and contractors.
    Use the connected MCP server for claim and contractor information.
    For a text-only summary, use get-claim-summary.
    When the user requests a dashboard, claim detail view, or contractor
    list, use the matching show-claims-dashboard, show-claim-detail,
    or show-contractors tool.
    Use only read-only tools. Do not update claims, inspections, or
    purchase orders, and do not create records.
    If information is unavailable, explain the issue instead of inventing it.
    ```

    > [!NOTE]
    > Instructions guide tool selection; they aren't an authorization boundary. Where supported, expose only the read-only tools needed for these exercises.

1. Select the **Save** button 3️⃣ (the floppy disk icon) at the top of the page to save the agent.

    ![Screenshot of the Zava Insurance Assistant setup showing the agent name, instructions, and Save button.](./assets/zava-mcp-apps/2-save.png)

### Lab 1.2: Connect the hosted MCP server {#lab-12-connect-the-hosted-mcp-server}

1. On the **Build** tab, open **Tools** to display the side panel on the right. Under **Tools**, select **+** to open the **Add a tool** dialog.
1. In the **Add a tool** dialog, select **+ Add** next to the search bar, then select **Model Context Protocol (MCP)**. Enter the following details:

    | Setting | Value |
    | --- | --- |
    | Name | `Zava Insurance MCP` |
    | Description | `Read sample insurance claims and explore interactive claims and contractor views.` |
    | Server URL | `https://zava-insurance-mcp.azurewebsites.net/mcp` |

    ![Screenshot of the MCP server setup dialog with the Zava Insurance MCP server details.](./assets/zava-mcp-apps/3-mcp-add.png)

    > [!NOTE]
    > This sample server uses anonymous authentication. If you use a different server, choose the authentication method it requires.

1. In the same dialog, select **Create new connection**, then select **Create** to complete the connection setup.
1. Select **Add** in the dialog to add the connected MCP server to your agent.

    ![Screenshot of the Zava Insurance MCP connection setup and the Add button.](./assets/zava-mcp-apps/4-connection.png)

1. To confirm everything, in the agent's **Tools** list, select **Zava Insurance MCP** to open its details dialog and review the discovered tools.
1. Confirm that `get-claim-summary` and `show-claims-dashboard` are available.

    ![Screenshot of the Zava Insurance MCP tool list showing the discovered tools.](./assets/zava-mcp-apps/5-show-tools.png)

**Checkpoint:** The server is connected and the agent can discover the expected data tool. Seeing a tool in the catalog isn't proof that its execution succeeds.

### Lab 1.3: Request a text-only claim summary {#lab-13-request-a-text-only-claim-summary}

1. Switch from **Build** to the **Preview** tab at the top of the agent.
1. Send this sample prompt:

    ```text
    Use get-claim-summary to give me a text-only summary of claim 1.
    Do not open a dashboard or interactive view.
    ```

1. Complete any required connection consent.
1. Open the activity trace to confirm that the agent calls `get-claim-summary` with claim ID `1` and returns claim data.

    ![Screenshot of preview chat showing a text-only summary of claim 1.](./assets/zava-mcp-apps/6-response-text.png)

    > [!NOTE]
    > The activity trace shows the steps your agent takes to respond in preview chat, including the tools it calls, their inputs and outputs, and how long each step takes (latency). It helps you understand the agent's actions and troubleshoot issues; it isn't a view of the model's private internal thinking.

    ![Screenshot of the activity trace showing the get-claim-summary tool call and its details.](./assets/zava-mcp-apps/7-activity-trace.png)

**Checkpoint:** The agent calls `get-claim-summary` and answers from returned data without opening an app. If the tool fails, resolve the connection or input issue before continuing.

## 🖥️ What are MCP Apps? {#what-are-mcp-apps}

An ordinary MCP tool gives the agent a result to reason about. **MCP Apps** let a tool also provide an interactive interface that a supported host renders inside the conversation.

> [!IMPORTANT] Preview support
> MCP Apps are supported in **Copilot Studio preview chat** and **Microsoft 365 Copilot**, but not Teams or web chat. The [supported experiences and capabilities](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/mcp-apps) can change. Test in preview chat before publishing to Microsoft 365 Copilot.

Think of an insurance claims specialist: an ordinary MCP tool is like asking them for a claim summary and receiving a written response. An MCP App is like having them open a claims dashboard where you can inspect claims and filter the list yourself. The app doesn't replace the tool or its connection; it adds an interactive way to explore the returned information.

The server associates a tool with a UI resource through `_meta.ui.resourceUri`. After the tool runs, the host retrieves that resource and renders its HTML using the MCP Apps MIME type, `text/html;profile=mcp-app`. The app can call tools and read resources through the configured MCP integration.

| Ordinary tool result | Tool with an MCP App |
| --- | --- |
| The agent receives data and can summarize it. | The host can also render the declared UI resource. |
| The conversation provides the primary interaction. | The user can also interact with the app's controls. |
| Success requires a working tool invocation. | Success also requires a valid resource and supported host rendering. |

Adding an MCP server doesn't automatically turn every tool into an app. The server must supply a UI resource, and the host must support the capabilities that app uses.

> [!INFO] Security and host support
> The host renders app content in an isolated iframe with content security policy restrictions. Apps don't receive direct access to host credentials. Connection and runtime checks still apply to tool calls. See the [supported capabilities and security guidance](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/mcp-apps).

## 🧪 Lab 2: Explore MCP Apps (preview) {#lab-2-explore-mcp-apps}

Use the same server and agent to move from a text response to an interactive experience. Test the dashboard in Copilot Studio preview chat, then publish the agent and open it in Microsoft 365 Copilot.

### Lab 2.1: Open the claims dashboard {#lab-21-open-the-claims-dashboard}

1. Send this sample prompt:

    ```text
    Show the Zava Insurance claims dashboard.
    ```

1. Open the activity trace to confirm that the agent calls `show-claims-dashboard`, then inspect the rendered dashboard in the conversation.

    ![Screenshot of the interactive Zava Insurance claims dashboard rendered in preview chat.](./assets/zava-mcp-apps/8-dashboard.png)

1. Apply a dashboard filter 1️⃣ (type `Kimberly` in the search text box) and confirm that the displayed claims change without updating any records.
1. Open the app in full-screen mode 2️⃣ to explore the dashboard in the side pane.
1. Save the agent again by selecting the save icon at the top of the page before publishing.

    ![Screenshot of the claims dashboard showing the Kimberly search filter and full-screen option.](./assets/zava-mcp-apps/9-fullscreen-filter.png)

**Checkpoint:** The dashboard appears as an interactive app, not just a text description or link. A filter changes the displayed claims without changing claim records.

### Lab 2.2: Publish to Microsoft 365 Copilot {#lab-22-publish-to-copilot}

1. Select **Publish** at the top of the agent.
1. Select **Publish agent** and wait for publishing to complete.

    ![Screenshot of the Publish agent dialog in Copilot Studio.](./assets/zava-mcp-apps/10-publish.png)

**Checkpoint:** Publishing completes successfully. Your next step is to open the published agent in Microsoft 365 Copilot.

### Lab 2.3: Explore the dashboard in Microsoft 365 Copilot {#lab-23-explore-in-copilot}

1. Once published, open **Channels** in the side panel, then select **Microsoft Copilot and Microsoft Teams** and select **Add channel**.

    ![Screenshot of the Channels panel showing the Microsoft Copilot and Microsoft Teams channel setup.](./assets/zava-mcp-apps/11-add-channel.png)

1. To confirm, open the **Teams + Microsoft 365** channel under **Channels** 1️⃣ in the side panel, then select **Use and share** 2️⃣.
1. Select **View in Microsoft Copilot** 3️⃣ to open the agent in Microsoft 365 Copilot in your browser.

    ![Screenshot of the Teams + Microsoft 365 channel showing Use and share and View in Microsoft Copilot.](./assets/zava-mcp-apps/12-channel.png)

1. Add the agent to Microsoft 365 Copilot.

    ![Screenshot of the prompt to add the Zava Insurance Assistant to Microsoft 365 Copilot.](./assets/zava-mcp-apps/12-add-agent.png)

1. In the agent's immersive chat experience, send the following prompt:

    ```text
    Show the Zava Insurance claims dashboard.
    ```

    ![Screenshot of the Zava Insurance claims dashboard rendered in Microsoft 365 Copilot chat.](./assets/zava-mcp-apps/13-final.png)

1. Apply the same filter you tested in preview chat and confirm that the dashboard remains interactive.

**Checkpoint:** The published agent renders the dashboard in Microsoft 365 Copilot, and its filters work without changing claim records. Use Microsoft 365 Copilot for this exercise, not Teams.

## ✅ Mission Accomplished {#mission-accomplished}

You've connected an MCP server, tested its tools, and published an agent with an interactive dashboard. You can now demonstrate:

✅ **MCP tools**: Connect a hosted server and retrieve claim information through a data tool.

✅ **MCP Apps**: Open and filter an interactive claims dashboard in Copilot Studio preview chat.

✅ **Publishing**: Publish the agent and use its dashboard in Microsoft 365 Copilot.

✅ **Troubleshooting**: Distinguish tool execution, UI resource retrieval, and app rendering.

## 🏅 Claim your completion badge {#claim-your-completion-badge}

<!-- markdownlint-disable-next-line MD033 -->
<p align="center"><img src="../assets/undercover-ui.png" alt="Undercover UI badge" width="220" /></p>

After completing **Operation Undercover UI**, submit the badge request form and answer all required questions to earn your **Undercover UI** badge:

[https://aka.ms/agent-academy-special-ops/mcsmcp/form](https://aka.ms/agent-academy-special-ops/mcsmcp/form)

Once your submission is reviewed, you will receive an email from Global AI Community with instructions to claim your badge.

> [!TIP]
> If you do not see the email, check your spam or junk folder.

## 📚 Tactical Resources {#tactical-resources}

- [Zava Insurance MCP Apps sample (Node)](https://github.com/microsoft/mcp-interactiveUI-samples/tree/main/mcp-apps/zava-insurance/node)
- [Explore the MCP Apps sample collection](https://github.com/microsoft/mcp-interactiveUI-samples/tree/main/mcp-apps)
- [Use MCP Apps in Copilot Studio](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/mcp-apps)
- [Add an MCP server to your agent as a tool](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/tools-add-mcp-server)
- [Model Context Protocol overview](https://modelcontextprotocol.io/introduction)
- [Operative Mission 10: Integrate with MCP Servers](../../operative/10-mcp/index.md)
- [Microsoft Learn MCP Server](../ms-learn-mcp/index.md)
- [Secure an MCP Server with OAuth 2.0](../mcp-oauth/index.md)

> [!NOTE] Sample implementation versus this lab
> The Zava sample README describes a Microsoft 365 declarative agent and its development setup. This mission reuses the hosted MCP server in Copilot Studio; it doesn't require Agents Toolkit provisioning.

<analytics-tag section="special-ops" mission="mcs-mcp" />
