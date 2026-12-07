import FeaturePage from '../../components/FeaturePage';

export default function IncidentsIndex() {
    return (
        <FeaturePage
            title="Incidents"
            description="A single timeline of outages, acknowledgements, and recoveries."
            icon="incidents"
            emptyTitle="No incidents to show"
            emptyDescription="When a monitor fails, Pulse opens an incident here and keeps your team in the loop until it recovers."
            bullets={[
                'Automatic incident creation',
                'Acknowledgements and notes',
                'Downtime duration tracking',
                'Post-incident summaries',
            ]}
        />
    );
}
