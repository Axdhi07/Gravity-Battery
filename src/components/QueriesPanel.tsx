import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Database } from '../lib/supabase';
import { X } from 'lucide-react';

type Query = Database['public']['Tables']['queries']['Row'];

interface QueriesPanelProps {
  onClose: () => void;
}

export default function QueriesPanel({ onClose }: QueriesPanelProps) {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQueries();
  }, []);

  const loadQueries = async () => {
    const { data } = await supabase
      .from('queries')
      .select('*')
      .order('display_order', { ascending: true });

    if (data) {
      setQueries(data);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Help & FAQs</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Common questions about the gravity battery system
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center text-slate-600 dark:text-slate-400 py-8">
              Loading questions...
            </div>
          ) : (
            <div className="space-y-6">
              {queries.map((query) => (
                <div
                  key={query.id}
                  className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-6 transition-colors duration-300"
                >
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
                    {query.question}
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {query.answer}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3 px-4 rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
