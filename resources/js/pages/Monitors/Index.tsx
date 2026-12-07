import FeaturePage from '../../components/FeaturePage';

export default function MonitorsIndex() {
    return (
        <FeaturePage
            title="Monitors"
            description="Track uptime and response time for your websites and APIs."
            icon="monitors"
            emptyTitle="No monitors yet"
            emptyDescription="Monitors check a URL on a schedule and raise an incident when it stops responding."
            bullets={[
                'HTTP and keyword checks',
                'Custom check intervals',
                'Response time history',
                'Multi-region probes',
            ]}
        />
    );
}
