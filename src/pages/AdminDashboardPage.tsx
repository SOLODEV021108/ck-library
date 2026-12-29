import React, { useState } from 'react';
import {
  Shield,
  Users,
  BookOpen,
  Headphones,
  Activity,
  RefreshCw,
  CheckCircle2,
  KeyRound,
  FileClock,
} from 'lucide-react';
import {
  CURATED_BOOKS,
  FEATURED_AUTHORS,
  INITIAL_API_PROVIDERS,
  INITIAL_AUDIT_LOGS,
  SUBJECT_CATEGORIES,
} from '../data/catalogSeed';
import type { ApiProviderConfig, AuditLogEntry } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const [providers, setProviders] = useState<ApiProviderConfig[]>(INITIAL_API_PROVIDERS);
  const [logs, setLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [activeTab, setActiveTab] = useState<'overview' | 'apis' | 'catalogue' | 'audit'>('overview');
  const [testingId, setTestingId] = useState<string | null>(null);

  const toggleProvider = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
    const target = providers.find((p) => p.id === id);
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'admin@cklibrary.app',
        actorRole: 'admin',
        action: 'PROVIDER_TOGGLE',
        target: target?.name || id,
        details: `${target?.enabled ? 'Disabled' : 'Enabled'} provider in aggregation engine.`,
        severity: 'warning',
      },
      ...prev,
    ]);
  };

  const testConnection = async (provider: ApiProviderConfig) => {
    setTestingId(provider.id);
    const started = performance.now();
    try {
      const testUrl =
        provider.id === 'openlibrary'
          ? 'https://openlibrary.org/search.json?q=meditations&limit=1'
          : provider.id === 'googlebooks'
            ? 'https://www.googleapis.com/books/v1/volumes?q=meditations&maxResults=1'
            : provider.baseUrl;
      await fetch(testUrl, { mode: 'no-cors' });
      const latency = Math.round(performance.now() - started);
      setProviders((prev) =>
        prev.map((p) =>
          p.id === provider.id
            ? { ...p, status: 'healthy', avgLatencyMs: latency, lastCheckedAt: new Date().toISOString() }
            : p
        )
      );
      setLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: 'admin@cklibrary.app',
          actorRole: 'admin',
          action: 'API_HEALTH_TEST',
          target: provider.name,
          details: `Connection verified (${latency}ms).`,
          severity: 'info',
        },
        ...prev,
      ]);
    } catch {
      setProviders((prev) =>
        prev.map((p) => (p.id === provider.id ? { ...p, status: 'degraded' } : p))
      );
    } finally {
      setTestingId(null);
    }
  };

  const stats = [
    { label: 'Total Books', value: CURATED_BOOKS.length.toLocaleString(), icon: BookOpen },
    { label: 'Authors Indexed', value: FEATURED_AUTHORS.length.toLocaleString(), icon: Users },
    { label: 'Subjects', value: SUBJECT_CATEGORIES.length.toString(), icon: Activity },
    {
      label: 'Audiobooks',
      value: CURATED_BOOKS.filter((b) => b.audiobookAvailable).length.toString(),
      icon: Headphones,
    },
    {
      label: 'Active APIs',
      value: `${providers.filter((p) => p.enabled).length} / ${providers.length}`,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#D6B36A]">
            <Shield className="w-3.5 h-3.5" /> Administrator Console
          </p>
          <h1 className="editorial-title text-3xl sm:text-4xl font-semibold text-white mt-1">
            CK Library Operations
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'apis', label: 'API Management' },
              { id: 'catalogue', label: 'Catalogue' },
              { id: 'audit', label: 'Audit Logs' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                activeTab === t.id
                  ? 'bg-[#D6B36A] text-[#09090B]'
                  : 'border border-[#292930] bg-[#141418] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#292930] bg-[#141418] p-5">
            <s.icon className="w-4 h-4 text-[#D6B36A] mb-3" />
            <p className="text-2xl font-semibold text-white">{s.value}</p>
            <p className="text-xs text-[#A1A1AA] mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {activeTab === 'apis' || activeTab === 'overview' ? (
        <section className="rounded-2xl border border-[#292930] bg-[#141418] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#292930] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                API Provider Management
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Private secrets remain server-side in Supabase Edge Functions and are masked here.
              </p>
            </div>
            <KeyRound className="w-4 h-4 text-[#D6B36A]" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1C1C22] text-[#A1A1AA]">
                <tr>
                  <th className="px-6 py-3 font-medium">Provider</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Credential</th>
                  <th className="px-6 py-3 font-medium">Latency</th>
                  <th className="px-6 py-3 font-medium">Rate Limit</th>
                  <th className="px-6 py-3 font-medium">Schedule</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292930] text-[#E4E4E7]">
                {providers.map((p) => (
                  <tr key={p.id} className="hover:bg-[#1C1C22]/50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{p.name}</p>
                      <p className="text-[11px] text-[#71717A]">{p.baseUrl}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                          p.enabled && p.status === 'healthy'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {p.enabled ? p.status : 'disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-[#A1A1AA]">
                      {p.maskedKey || 'Public (No key)'}
                    </td>
                    <td className="px-6 py-4 tabular-nums">{p.avgLatencyMs}ms</td>
                    <td className="px-6 py-4">{p.rateLimitPerMin}/min</td>
                    <td className="px-6 py-4 text-[#A1A1AA]">{p.refreshSchedule}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => testConnection(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#292930] bg-[#09090B] px-2.5 py-1 text-[11px] text-white hover:border-[#D6B36A]/50"
                      >
                        <RefreshCw className={`w-3 h-3 ${testingId === p.id ? 'animate-spin' : ''}`} />
                        Test
                      </button>
                      <button
                        onClick={() => toggleProvider(p.id)}
                        className="rounded-lg border border-[#292930] bg-[#09090B] px-2.5 py-1 text-[11px] text-[#D6B36A] hover:border-[#D6B36A]/50"
                      >
                        {p.enabled ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'catalogue' && (
        <section className="rounded-2xl border border-[#292930] bg-[#141418] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#292930]">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Catalogue Records ({CURATED_BOOKS.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1C1C22] text-[#A1A1AA]">
                <tr>
                  <th className="px-6 py-3 font-medium">Title</th>
                  <th className="px-6 py-3 font-medium">Author</th>
                  <th className="px-6 py-3 font-medium">Year</th>
                  <th className="px-6 py-3 font-medium">Source</th>
                  <th className="px-6 py-3 font-medium">Availability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292930] text-[#E4E4E7]">
                {CURATED_BOOKS.map((b) => (
                  <tr key={b.id} className="hover:bg-[#1C1C22]/50">
                    <td className="px-6 py-3.5 font-medium text-white">{b.title}</td>
                    <td className="px-6 py-3.5">{b.authors.join(', ')}</td>
                    <td className="px-6 py-3.5">{b.publicationYear}</td>
                    <td className="px-6 py-3.5 text-[#D6B36A]">{b.sourceProvider}</td>
                    <td className="px-6 py-3.5 uppercase text-[10px]">{b.availability}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(activeTab === 'audit' || activeTab === 'overview') && (
        <section className="rounded-2xl border border-[#292930] bg-[#141418] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileClock className="w-4 h-4 text-[#D6B36A]" />
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Recent Audit Logs
            </h2>
          </div>
          <div className="space-y-2.5">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#292930] bg-[#1C1C22]/60 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#D6B36A] mr-2">{log.action}</span>
                  <span className="text-white font-medium">{log.target}</span>
                  <p className="text-[#A1A1AA] mt-0.5">{log.details}</p>
                </div>
                <div className="text-[11px] text-[#71717A] shrink-0">
                  {log.actor} · {new Date(log.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
