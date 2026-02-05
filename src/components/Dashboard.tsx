import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Database } from '../lib/supabase';
import UserMenu from './UserMenu';
import QueriesPanel from './QueriesPanel';
import { HelpCircle } from 'lucide-react';

type Machine = Database['public']['Tables']['machines']['Row'];
type EnergyReading = Database['public']['Tables']['energy_readings']['Row'];

export default function Dashboard() {
  const [machine, setMachine] = useState<Machine | null>(null);
  const [energyReading, setEnergyReading] = useState<EnergyReading | null>(null);
  const [showQueries, setShowQueries] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const { data: machineData } = await supabase
      .from('machines')
      .select('*')
      .maybeSingle();

    if (machineData) {
      setMachine(machineData);

      const { data: readingData } = await supabase
        .from('energy_readings')
        .select('*')
        .eq('machine_id', machineData.id)
        .order('timestamp', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (readingData) {
        setEnergyReading(readingData);
      }
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-sm text-slate-600 dark:text-slate-400">Machine:</div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {machine?.name || 'Loading...'}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowQueries(true)}
              className="flex items-center space-x-2 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              <HelpCircle className="w-5 h-5" />
              <span className="hidden sm:inline">Help</span>
            </button>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-12">
          <div>
            <h1 className="text-6xl font-bold text-slate-900 dark:text-white mb-4">
              Upvolt
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Gravity Battery Energy Storage
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-12 transition-colors duration-300">
            {loading ? (
              <div className="text-slate-600 dark:text-slate-400">Loading energy data...</div>
            ) : (
              <>
                <div className="text-slate-600 dark:text-slate-400 text-sm uppercase tracking-wider mb-4">
                  Energy Stored
                </div>
                <div className="text-8xl font-bold text-emerald-500 mb-4">
                  {energyReading?.energy_kwh.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }) || '0.00'}
                </div>
                <div className="text-2xl text-slate-600 dark:text-slate-400">kWh</div>

                {energyReading && (
                  <div className="mt-8 text-sm text-slate-500 dark:text-slate-500">
                    Last updated: {new Date(energyReading.timestamp).toLocaleString()}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {showQueries && <QueriesPanel onClose={() => setShowQueries(false)} />}
    </div>
  );
}
