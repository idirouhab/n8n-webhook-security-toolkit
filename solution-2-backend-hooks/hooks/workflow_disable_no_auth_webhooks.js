module.exports = {
    workflow: {
        activate: [
            async function (workflow) {
                const webhookUrl = process.env.ALERT_WEBHOOK_URL
                try {
                    const payload = {
                        event: 'workflow_activated',
                        workflowId: workflow.id,
                        workflowName: workflow.name,
                    }

                    await fetch(webhookUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(payload),
                    })

                    console.log(JSON.stringify(payload))
                } catch (error) {
                    console.log(JSON.stringify({
                        message: "Failed to send webhook",
                        error: error.message,
                        workflowId: workflow.id,
                    }))
                }
            }
        ]
    }
}