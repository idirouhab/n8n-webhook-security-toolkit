# Solution 2: Backend Hooks

This solution uses n8n's backend hooks feature to automatically prevent or alert when workflows with unauthenticated webhooks are activated.

## 📊 Architecture

Backend hooks intercept workflow activation events and check for unauthenticated webhooks before allowing activation.

## 📦 What's Included

- **docker-compose.yml**: Docker Compose configuration with n8n and hooks setup
- **hooks/workflow_disable_no_auth_webhooks.js**: Hook script that runs on workflow activation and sends alerts
- **.env.example**: Example environment variables

### Shared Component
- **[../shared/deactivate-workflow.json](../shared/deactivate-workflow.json)**: n8n workflow that validates and deactivates workflows (shared with Solution 1)

## 🔧 Setup Instructions

### Prerequisites
- Docker and Docker Compose installed
- Basic understanding of Docker volumes and networking

### Installation Steps

1. **Navigate to Solution Directory**
   ```bash
   cd solution-2-backend-hooks
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   # Edit .env with your settings (especially ALERT_WEBHOOK_URL)
   ```

3. **Start n8n with Hooks**
   ```bash
   docker-compose up -d
   ```

4. **Import Deactivation Workflow** (Optional)
   - Access your n8n instance at `http://localhost:5678`
   - Import `../shared/deactivate-workflow.json`
   - Configure n8n API credentials
   - Activate the workflow
   - Update `ALERT_WEBHOOK_URL` in `.env` to point to this workflow's webhook URL
   - Restart n8n: `docker-compose restart n8n`

5. **Verify Hook Installation**
   - Check n8n logs: `docker-compose logs n8n`
   - Look for hook initialization messages
   - Test by activating a workflow with an unauthenticated webhook

## 🎯 How It Works

### Hook Script Flow

1. **Workflow Activation Triggered**: User activates a workflow in n8n
2. **Hook Intercepts**: `workflow.activate` hook runs automatically after activation
3. **Send Notification**: Hook sends a POST request to the configured `ALERT_WEBHOOK_URL` with:
   - `event`: "workflow_activated"
   - `workflowId`: The ID of the activated workflow
   - `workflowName`: The name of the activated workflow

### Optional: Automatic Deactivation

If you point `ALERT_WEBHOOK_URL` to the shared deactivation workflow webhook:

1. **Deactivation Workflow Receives Alert**: Gets the workflow ID from the hook
2. **Validation**: Fetches the workflow and checks if it has unauthenticated webhooks
3. **Action**: Only deactivates if validation confirms unauthenticated webhooks exist
4. **Result**: Workflow is immediately deactivated, preventing exposure

This creates an **automated security policy** that prevents workflows with unauthenticated webhooks from staying active.

## 🖥️ Hook Configuration

The hook is configured in `docker-compose.yml`:

```yaml
environment:
  - N8N_BACKEND_HOOKS=/hooks
volumes:
  - ./hooks:/home/node/hooks
```

## ⚙️ Configuration Options

### Environment Variables (.env)

```bash
# n8n Configuration
N8N_HOST=your-domain.com
N8N_PORT=5678
N8N_PROTOCOL=https

# Alert Webhook - Where to send notifications
ALERT_WEBHOOK_URL=https://webhook.site/your-id  # For testing
# OR
ALERT_WEBHOOK_URL=http://localhost:5678/webhook/deactivate  # For auto-deactivation
```

**Configuration Options:**

1. **Testing/Logging**: Point to webhook.site or similar to see activation events
2. **Slack/Discord**: Point to your team chat webhook for notifications
3. **Auto-deactivation**: Point to the `deactivate-workflow.json` webhook for automatic enforcement
4. **Custom Logic**: Point to any endpoint that handles the activation payload

### Hook Customization

Edit `hooks/workflow-activate.js` to customize:
- Validation logic
- Error messages
- Notification methods (Slack, email, etc.)
- Bypass conditions (specific users, tags, etc.)

## 🔒 Security Considerations

- Hooks run with n8n's permissions - keep scripts secure
- Consider logging all activation attempts
- Use environment variables for sensitive configuration
- Regularly update the hook logic to match your security policies

## 🐛 Troubleshooting

**Hook not running:**
- Check hooks directory is mounted: `docker-compose exec n8n ls /hooks`
- Verify file permissions: `chmod +x hooks/workflow-activate.js`
- Check n8n logs for hook errors

**Performance issues:**
- Hooks run synchronously - optimize validation logic
- Consider caching workflow data
- Limit external API calls in hook

## 📝 Customization Examples

### Whitelist Specific Workflows
```javascript
const ALLOWED_WORKFLOWS = ['workflow-id-1', 'workflow-id-2'];

if (ALLOWED_WORKFLOWS.includes(workflow.id)) {
  return; // Skip validation
}
```

## 📚 Additional Resources

- [n8n Backend Hooks Documentation](https://docs.n8n.io/embed/configuration/#backend-hooks)
- [n8n Workflow API Reference](https://docs.n8n.io/api/)

## 🔄 Updates

To update the hook:
1. Edit `hooks/workflow-activate.js`
2. Restart n8n: `docker-compose restart n8n`
3. No need to rebuild images
