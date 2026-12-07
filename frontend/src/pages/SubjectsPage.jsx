import { useCallback, useEffect, useState } from 'react';
import { FolderPlus, Sparkles, FolderKanban } from 'lucide-react';
import { subjectsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import SubjectCard from '../components/subjects/SubjectCard';
import SubjectModal from '../components/subjects/SubjectModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function SubjectsPage() {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await subjectsApi.list();
      setSubjects(res.subjects || []);
    } catch (err) {
      showToast(err.message || 'Failed to load subjects', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const handleSave = async (payload) => {
    if (editingSubject) {
      await subjectsApi.update(editingSubject.id, payload);
      showToast('Subject updated!');
    } else {
      await subjectsApi.create(payload);
      showToast('Subject created!');
    }
    setEditingSubject(null);
    loadSubjects();
  };

  const handleDelete = async (subj) => {
    if (!window.confirm(`Delete subject "${subj.name}"? Existing notes will remain uncategorized.`)) {
      return;
    }
    try {
      await subjectsApi.delete(subj.id);
      showToast('Subject deleted.');
      loadSubjects();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSeedPresets = async () => {
    try {
      await subjectsApi.seedPresets();
      showToast('Starter CS & Math subjects added!');
      loadSubjects();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            My Subjects
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize your courses with pastel folders, custom icons, and quick filtering.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button onClick={handleSeedPresets} className="btn-secondary">
            <Sparkles className="h-4 w-4 text-lavender-600" />
            Add Sample Subjects
          </button>
          <button
            onClick={() => {
              setEditingSubject(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <FolderPlus className="h-4 w-4" />
            Add Subject
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your subjects..." />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No subjects yet"
          description="Create subjects like Data Structures, Java Programming, Mathematics, Digital Design, Operating Systems, or Computer Networks."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setEditingSubject(null);
                  setModalOpen(true);
                }}
                className="btn-primary"
              >
                <FolderPlus className="h-4 w-4" />
                Create Subject
              </button>
              <button onClick={handleSeedPresets} className="btn-secondary">
                <Sparkles className="h-4 w-4" />
                Load Sample Subjects
              </button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subj) => (
            <SubjectCard
              key={subj.id}
              subject={subj}
              onEdit={(s) => {
                setEditingSubject(s);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <SubjectModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSave}
        initialSubject={editingSubject}
      />
    </div>
  );
}
