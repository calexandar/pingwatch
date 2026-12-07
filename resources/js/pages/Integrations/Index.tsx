import FeaturePage from '../../components/FeaturePage';

export default function IntegrationsIndex() {
    return (
        <FeaturePage
            title="Integrations"
            description="Send alerts where your team already works."
            icon="integrations"
            eyebrow="Planned"
            emptyTitle="No integrations connected"
            emptyDescription="Connect a channel and Pulse will deliver incident notifications the moment something changes."
            bullets={['Slack', 'Email', 'Webhooks', 'PagerDuty']}
        />
    );
}
