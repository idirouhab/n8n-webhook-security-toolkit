# Solution 1: Workflow-Based Approach

This solution uses n8n workflows to identify and manage workflows with unauthenticated webhook triggers.

## 📊 Architecture

```mermaid
graph TB
    Start([User accesses dashboard])
    
    subgraph "Visualization"
        W1[Webhook GET /show-me<br/>]
        GMW[Get many workflows<br/>tag: test]
        F1[Filter<br/>active = true]
        SO[Split Out<br/>nodes array]
        F2[Filter<br/>type = webhook]
        F3[Filter<br/>no authentication]
        IF{Has data?}
        EF[Edit Fields<br/>id + name]
        AGG[Aggregate<br/>all items]
        RESP[Respond to Webhook<br/>HTML Dashboard]
    end
    
   
    Start --> W1
    W1 --> GMW
    GMW --> F1
    F1 --> SO
    SO --> F2
    F2 --> F3
    F3 --> IF
    IF -->|Yes| EF
    IF -->|No| RESP
    EF --> AGG
    AGG --> RESP

    
    style W1 fill:#ea4c89
    style RESP fill:#00ba7c
    style IF fill:#ffd700
```

## 📦 What's Included

- **dashboard-workflows-no-auth.json**: Workflow that scans and displays all workflows with unauthenticated webhooks in an interactive HTML dashboard

### Shared Component
- **[../shared/deactivate-workflow.json](../shared/deactivate-workflow.json)**: Workflow that receives deactivation requests and validates before deactivating (shared with Solution 2)

## 🔧 Setup Instructions

### Prerequisites
- n8n instance (self-hosted or cloud)
- n8n API credentials configured

### Installation Steps

1. **Import the Deactivation Workflow** (Optional but recommended)
   - Open your n8n instance
   - Go to Workflows → Import from File
   - Import `../shared/deactivate-workflow.json`
   - Configure the n8n API credentials
   - Activate the workflow
   - Note the webhook URL (e.g., `https://your-n8n.com/webhook/deactivate`)

2. **Import the Dashboard Workflow**
   - Import `dashboard-workflows-no-auth.json`
   - Configure the n8n API credentials

3. **Configure the Dashboard Workflow**
   - Open the **CONFIG** node (the first node after the webhook)
   - Update the configuration values:
     - `DeactiveWorkflowEndPoint`: URL to your deactivation endpoint from step 1 (e.g., `https://your-n8n.com/webhook/deactivate`)
     - `tags`: Tag to filter workflows (leave empty to check all workflows)

4. **Activate the Dashboard Workflow**
   - Activate the workflow
   - Note the webhook URL (e.g., `https://your-n8n.com/webhook/show-me`)

## 🎯 How It Works

### Dashboard Workflow (`dashboard-workflows-no-auth.json`)

1. **Webhook Trigger**: Workflow starts when you access the `/show-me` endpoint (GET request)
2. **Config Loading**: Reads configuration from the CONFIG node (endpoint URL and tags filter)
3. **Fetch Active Workflows**: Gets all **active** workflows matching the configured tags using n8n API (filters applied at API level for efficiency)
4. **Split Nodes**: Separates out the nodes array from each workflow for individual processing
5. **Filter Webhooks**: Identifies nodes of type `n8n-nodes-base.webhook`
6. **Filter No Auth**: Finds webhooks where `authentication` parameter doesn't exist
7. **Check Data**: Verifies there are results to display (if/else logic)
8. **Format Data**: Extracts workflow ID, name, and webhook path from the parent workflow
9. **Aggregate**: Combines all results into a single dataset
10. **Display Dashboard**: Returns an interactive HTML page with:
    - Workflow name and ID
    - Webhook path
    - Deactivate button (calls the configured endpoint)
    - Dark/Light theme toggle
    - Statistics counter

### Deactivation Workflow (`deactivate-workflow.json`)

This workflow provides a **secure endpoint** that validates before deactivating workflows:

1. **Webhook Trigger**: Receives POST request at `/deactivate` with `workflowId` in the body
2. **Get Workflow**: Fetches the full workflow details using the n8n API
3. **Split Nodes**: Separates out the nodes array to inspect individual nodes
4. **Filter Webhooks**: Identifies webhook nodes
5. **Filter No Auth**: Verifies the workflow **actually has** unauthenticated webhooks
6. **Deactivate**: Only deactivates if validation passes (prevents accidental deactivation)

**Security Feature**: This workflow validates that a workflow truly has unauthenticated webhooks before deactivating it, preventing malicious or accidental deactivation of secure workflows.

## 🖥️ Usage

1. **Access the Dashboard**
   - Open your browser and navigate to the webhook URL: `https://your-n8n.com/webhook/show-me`
   - The dashboard will load automatically

2. **Review the Information**
   The dashboard displays:
   - **Workflow name**: The name of the workflow
   - **Workflow ID**: Unique identifier (in monospace font)
   - **Webhook path**: The specific path for the webhook trigger
   - **Deactivate button**: Red button to disable the workflow

3. **Statistics Bar**
   - **Total Webhooks**: Total number of webhooks found
   - **Sin Autenticación**: Count of unsecured webhooks
   - **Desactivados**: Number of workflows you've deactivated

4. **Theme Toggle**
   - Click the theme toggle button (top right) to switch between dark and light modes

5. **Deactivate a Workflow** (Optional)
   - Click the "Desactivar" button next to any workflow
   - The button will send a POST request to your configured deactivation endpoint
   - A toast notification will confirm the action

## ⚙️ Configuration

### Required Credentials
- n8n API credentials (API Key or OAuth2) for both workflows
  - Required permissions: `workflow:read`, `workflow:update`

### CONFIG Node Settings

The workflow includes a **CONFIG** node where you can customize:

| Setting | Description | Default Value | Example |
|---------|-------------|---------------|---------|
| `DeactiveWorkflowEndPoint` | URL endpoint that receives deactivation requests (the deactivate-workflow.json webhook) | `https://YOUR_INSTANCE/webhook/disable` | `https://n8n.example.com/webhook/deactivate` |
| `tags` | Filter workflows by specific tag (leave empty to check all workflows) | `""` (empty) | `production`, `staging`, `test` |

**Important**:
- Update the `DeactiveWorkflowEndPoint` to point to the webhook URL from your imported shared deactivation workflow
- If you don't want the deactivation feature, you can skip importing the shared workflow - the dashboard will still work for visualization

## 🔒 Security Considerations

- **Dashboard webhook**: Exposes workflow information - consider adding webhook authentication
- **Deactivation webhook**: Validates workflows before deactivating (only deactivates if unauthenticated webhooks are found)
- **API credentials**: Use credentials with minimum required permissions (`workflow:read`, `workflow:update`)
- **Access control**: Consider restricting access by IP or adding basic authentication to both webhooks
- **Audit trail**: Review n8n execution logs to track who deactivated workflows

## 🐛 Troubleshooting

**Workflow shows no results:**
- Verify n8n API credentials are correct
- Check that your workflows have the configured tag (if tags filter is set in CONFIG)
- Ensure your user has permission to list workflows
- Verify workflows are actually active (only active workflows are checked)
- Confirm the workflows with unauthenticated webhooks actually exist

**Webhook returns an error:**
- Check that the workflow is activated
- Verify the webhook path `/show-me` is correct
- Review workflow execution logs for errors

**Deactivate button doesn't work:**
- Verify the shared deactivation workflow (`../shared/deactivate-workflow.json`) is imported and activated
- Check the `DeactiveWorkflowEndPoint` in the CONFIG node points to the correct URL
- Ensure the deactivation workflow has n8n API credentials configured
- Check browser console for JavaScript errors
- Verify the workflow truly has unauthenticated webhooks (the deactivation workflow validates this)

## 📝 Customization

### Easy Customizations (CONFIG Node)
- **Tag Filter**: Change the `tags` value to filter different workflow groups
- **Deactivation Endpoint**: Update `DeactiveWorkflowEndPoint` to your actual endpoint

### Advanced Customizations
- **HTML/CSS Styling**: Edit the "Respond to Webhook" node to modify the dashboard appearance
- **Webhook Path**: Change the path in the "Webhook" node (default: `show-me`)
- **Filter Logic**: Modify filter nodes to check for different conditions (e.g., specific webhook paths, production environments)
- **Dashboard Data**: Add more fields in the "Add Workflow name and id" node (e.g., creation date, owner, last update)
- **Language**: Change the Spanish text in the HTML to your preferred language
- **Remove Deactivation**: Remove the deactivate button functionality if you only want to visualize
