import FeaturePage from '../../components/FeaturePage';

export default function StatusPagesIndex() {
    return (
        <FeaturePage
            title="Status Pages"
            description="Publish a clear, always-current view of your service health."
            icon="status-pages"
            emptyTitle="No status pages yet"
            emptyDescription="Status pages give customers a trustworthy place to check whether an issue is already known."
            bullets={['Public or private pages', 'Live component status', 'Incident history', 'Custom domains']}
        />
    );
}
