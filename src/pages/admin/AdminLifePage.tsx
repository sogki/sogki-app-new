import AdminPageLayout from './AdminPageLayout';
import { useLifeDashboardState } from '../../hooks/useLifeDashboardState';
import LifeGoals from '../../components/admin/life/LifeGoals';
import LifeHabits from '../../components/admin/life/LifeHabits';
import LifeReadingWidget from '../../components/admin/life/LifeReading';
import LifeJobSearchWidget from '../../components/admin/life/LifeJobSearch';
import LifeProjects from '../../components/admin/life/LifeProjects';
import LifeNotes from '../../components/admin/life/LifeNotes';
import AdminScansPage from './AdminScansPage';

type LifeSection = 'notes' | 'reading' | 'job-search' | 'goals' | 'life-projects' | 'scans';

const META: Record<LifeSection, { title: string; titleJp: string; description: string }> = {
  notes: {
    title: 'Notes',
    titleJp: 'メモ',
    description: 'Quick notes pinned to your life dashboard.',
  },
  reading: {
    title: 'Reading',
    titleJp: '読書',
    description: 'Track the book you are on and books finished.',
  },
  'job-search': {
    title: 'Job Search',
    titleJp: '就職活動',
    description: 'Applications, interviews, and upcoming appointments.',
  },
  goals: {
    title: 'Goals',
    titleJp: '目標',
    description: 'Savings and progress targets.',
  },
  'life-projects': {
    title: 'Life Projects',
    titleJp: 'プロジェクト',
    description: 'Personal projects tracked on the life dashboard — not the public site list.',
  },
  scans: {
    title: 'Scans',
    titleJp: 'スキャン',
    description: 'Captures from Ei mobile — OCR, barcodes, and product lookups.',
  },
};

export default function AdminLifePage({ section }: { section: LifeSection }) {
  const { payload, loading, error, load, patchPayload } = useLifeDashboardState();
  const meta = META[section];

  if (section === 'scans') {
    return <AdminScansPage />;
  }

  return (
    <AdminPageLayout
      title={meta.title}
      titleJp={meta.titleJp}
      description={meta.description}
      loading={loading && !payload}
      error={error && !payload ? error : null}
      onRetry={load}
    >
      {payload && (
        <div className="max-w-3xl">
          {section === 'notes' && (
            <LifeNotes
              notes={payload.notes}
              onChange={(notes) => patchPayload({ notes })}
              expanded
            />
          )}
          {section === 'reading' && (
            <LifeReadingWidget
              reading={payload.reading}
              onChange={(reading) => patchPayload({ reading })}
              expanded
            />
          )}
          {section === 'job-search' && (
            <LifeJobSearchWidget
              data={payload.jobSearch}
              onChange={(jobSearch) => patchPayload({ jobSearch })}
              expanded
            />
          )}
          {section === 'goals' && (
            <LifeGoals
              goals={payload.goals}
              onChange={(goals) => patchPayload({ goals })}
              expanded
            />
          )}
          {section === 'life-projects' && (
            <LifeProjects
              projects={payload.projects}
              onChange={(projects) => patchPayload({ projects })}
              expanded
            />
          )}
        </div>
      )}
    </AdminPageLayout>
  );
}
