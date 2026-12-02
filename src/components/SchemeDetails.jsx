import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronRight, ChevronDown, Loader2, Heart, Volume2, VolumeX } from 'lucide-react';
import { marked } from 'marked';
import MarkdownRenderer from './MarkdownRenderer';
import useLocalStorage from '../hooks/useLocalStorage';

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

function decodeHTMLEntities(text) {
  const txt = document.createElement('textarea');
  txt.innerHTML = text;
  return txt.value;
}

/**
 * Strips markdown symbols, headers, links, and HTML entities
 * to generate clean, natural-sounding plain text for speech synthesis.
 */
function stripMarkdown(md) {
  if (!md) return '';
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [Text](url) -> Text
    .replace(/[*_~`#>+-]/g, ' ')             // remove markdown chars
    .replace(/\s+/g, ' ')                    // collapse whitespace
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~`#>+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function Collapsible({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-200 rounded-xl mb-3 bg-white shadow-2xs overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center px-4 py-3 bg-slate-50 hover:bg-slate-100/80 text-left font-semibold text-slate-800 text-xs sm:text-sm transition cursor-pointer"
      >
        <span>{title}</span>
        {open ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
      </button>
      {open && <div className="p-4 bg-white border-t border-slate-100">{children}</div>}
    </div>
  );
}

export default function SchemeDetails() {
  const { slug } = useParams();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [likedSchemes, setLikedSchemes] = useLocalStorage('likedSchemes', []);
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage('recentlyViewed', []);

  const [explain, setExplain] = useState(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [applyProfile, setApplyProfile] = useState({
    age: '',
    income: '',
    state: '',
    occupation: '',
    category: '',
    gender: ''
  });
  const [applyResult, setApplyResult] = useState(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatResponse, setChatResponse] = useState(null);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    async function fetchScheme() {
      try {
        setLoading(true);
        const res = await fetch(`/api/schemes/${slug}`);
        if (!res.ok) throw new Error('Scheme not found');
        const data = await res.json();
        setScheme(data);
        if (data && data.slug) {
          const list = recentlyViewed.filter(s => s !== data.slug);
          setRecentlyViewed([data.slug, ...list]);
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchScheme();
  }, [slug]);

  const isLiked = scheme && likedSchemes.includes(scheme.slug);
  const toggleLike = () => {
    if (!scheme) return;
    if (isLiked) {
      setLikedSchemes(likedSchemes.filter(s => s !== scheme.slug));
    } else {
      setLikedSchemes([...likedSchemes, scheme.slug]);
    }
  };

  const handleExplain = async () => {
    setExplainLoading(true);
    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug })
      });
      const data = await res.json();
      setExplain(data);
    } catch (e) {
      setExplain({ error: e.message });
    } finally {
      setExplainLoading(false);
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    setChatLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, question: chatQuestion })
      });
      const data = await res.json();
      setChatResponse(data);
    } catch (e) {
      setChatResponse({ error: e.message });
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-slate-50">
        <Loader2 className="animate-spin w-8 h-8 text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600 p-8 text-center font-medium bg-slate-50 min-h-screen">Error: {error}</div>;
  }

  const getFirstUrl = () => {
    if (!scheme || !scheme.applicationProcess) return null;
    const first = scheme.applicationProcess.find(p => p.url);
    return first ? first.url : null;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-outfit flex items-center gap-3">
            <span>{scheme.title || scheme.schemeName}</span>
            <button
              onClick={toggleLike}
              className={`heart-btn ${isLiked ? 'liked' : ''} cursor-pointer`}
              aria-label={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart className="w-4 h-4" />
            </button>
          </h1>
        </div>

        {getFirstUrl() && (
          <a
            href={getFirstUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mb-6 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition"
          >
            Apply on Official Portal ↗
          </a>
        )}

        <TabNavigation
          scheme={scheme}
          handleExplain={handleExplain}
          explain={explain}
          explainLoading={explainLoading}
          handleChat={handleChat}
          chatQuestion={chatQuestion}
          setChatQuestion={setChatQuestion}
          chatLoading={chatLoading}
          chatResponse={chatResponse}
        />
      </section>
    </div>
  );
}

function rephraseCriterionToQuestion(rawText) {
  let text = rawText
    .replace(/^(\d+\.|\*|-|\+)\s*/, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&gt;/g, '')
    .trim();

  if (/age\s+(of\s+the\s+applicant\s+)?(must\s+be|should\s+be|is)\s+(at\s+least|above|minimum)\s+(\d+)/i.test(text)) {
    const ageMatch = text.match(/(\d+)\s*(years|yrs)?/i);
    if (ageMatch) return `Are you at least ${ageMatch[1]} years old?`;
  }
  if (/upper\s+age\s+limit\s+.*(is|of)\s+(\d+)\s*(years|yrs)?/i.test(text)) {
    const ageMatch = text.match(/(\d+)\s*(years|yrs)?/i);
    if (ageMatch) return `Are you ${ageMatch[1]} years of age or younger?`;
  }
  if (/aged\s+between\s+(\d+)\s*(years|yrs)?\s*(completed)?\s*and\s+(\d+)\s*(years|yrs)?/i.test(text)) {
    const m = text.match(/(\d+)\s*(?:years|yrs)?\s*(?:completed)?\s*and\s+(\d+)/i);
    if (m) return `Are you between ${m[1]} and ${m[2]} years of age?`;
  }

  if (/if\s+(the\s+applicant\s+is\s+a\s+)?male/i.test(text) && /sc\s*\/?\s*st/i.test(text)) {
    return 'If you are male, do you belong to the SC / ST category?';
  }
  if (/if\s+(the\s+applicant\s+is\s+a\s+)?female/i.test(text)) {
    return 'Are you a female applicant as required by this scheme?';
  }

  if (/greenfield\s+enterprise/i.test(text)) {
    return 'Is your business a new (Greenfield) enterprise rather than an existing one?';
  }
  if (/micro\s*,\s*small\s*(or|and)?\s*medium\s*enterprise|msme/i.test(text)) {
    return 'Is your enterprise registered as an MSME / Small Business?';
  }

  if (/not\s+be\s+in\s+default|not\s+a\s+defaulter/i.test(text)) {
    return 'Are you free from any loan default with a bank or financial institution?';
  }
  if (/individual\s+bank\s+account\s+holders.*consent.*auto-debit/i.test(text)) {
    return 'Do you hold an active bank account and consent to the annual premium auto-debit?';
  }

  if (/indian\s+nationals?\s+(are|is)\s+not\s+eligible/i.test(text)) {
    return 'Are you a non-Indian national (e.g. from an eligible partner country)?';
  }
  if (/resident\s+of\s+([A-Za-z\s]+)/i.test(text)) {
    const stateMatch = text.match(/resident\s+of\s+([A-Za-z\s]+)/i);
    if (stateMatch) return `Are you a permanent resident of ${stateMatch[1].trim()}?`;
  }

  if (/^law\s+students?\s+who\s+are\s+pursuing/i.test(text)) {
    return text.replace(/^law\s+students?\s+who\s+are\s+pursuing/i, 'Are you currently pursuing').replace(/\.?$/, '?');
  }
  if (/^law\s+graduates?\s+who\s+have\s+completed/i.test(text)) {
    return text.replace(/^law\s+graduates?\s+who\s+have\s+completed/i, 'Are you a law graduate who has completed').replace(/\.?$/, '?');
  }
  if (/^students?\s+who\s+have\s+appeared\s+in/i.test(text)) {
    return text.replace(/^students?\s+who\s+have\s+appeared\s+in/i, 'Have you appeared in').replace(/\.?$/, '?');
  }
  if (/applicant\s+(should|must)\s+possess\s+at\s+least\s+a\s+master/i.test(text)) {
    return 'Do you hold at least a Master’s Degree in Natural Sciences or an equivalent qualifying discipline?';
  }
  if (/applicant\s+(should|must)\s+be\s+fluent\s+in\s+the\s+english\s+language/i.test(text)) {
    return 'Are you fluent in the English language?';
  }

  if (/^(the\s+)?applicant\s+(must|should|ought\s+to)\s+be\s+/i.test(text)) {
    return text.replace(/^(the\s+)?applicant\s+(must|should|ought\s+to)\s+be\s+/i, 'Are you ').replace(/\.?$/, '?');
  }
  if (/^(the\s+)?applicant\s+(must|should|ought\s+to)\s+have\s+/i.test(text)) {
    return text.replace(/^(the\s+)?applicant\s+(must|should|ought\s+to)\s+have\s+/i, 'Do you have ').replace(/\.?$/, '?');
  }
  if (/^(the\s+)?applicant\s+(must|should|ought\s+to)\s+/i.test(text)) {
    return text.replace(/^(the\s+)?applicant\s+(must|should|ought\s+to)\s+/i, 'Do you ').replace(/\.?$/, '?');
  }
  if (/^(the\s+)?applicant\s+is\s+/i.test(text)) {
    return text.replace(/^(the\s+)?applicant\s+is\s+/i, 'Are you ').replace(/\.?$/, '?');
  }

  if (/^candidates?\s+(belonging\s+to|from)\s+/i.test(text)) {
    return text.replace(/^candidates?\s+(belonging\s+to|from)\s+/i, 'Do you belong to ').replace(/\.?$/, '?');
  }

  if (text.endsWith('?')) return text;
  return `Do you satisfy: ${text.replace(/\.?$/, '')}?`;
}

function parseEligibilityCriteria(eligibilityMd, schemeTitle) {
  if (!eligibilityMd || !eligibilityMd.trim()) {
    return [
      {
        id: 'crit-1',
        text: `Do you fulfill the basic target demographic requirements for "${schemeTitle || 'this scheme'}"?`,
        raw: 'Basic citizen qualification requirements'
      }
    ];
  }

  const lines = eligibilityMd
    .replace(/&amp;/g, '&')
    .replace(/&gt;/g, '>')
    .split(/\n|\r\n/)
    .map(l => l.trim())
    .filter(l => {
      if (!l) return false;
      if (/^#|^<br>|^---/i.test(l)) return false;
      if (/^\*\*(eligibility|criteria|overview|note)/i.test(l)) return false;
      const stripped = l.replace(/^(\d+\.|\*|-|\+)\s*/, '').trim();
      return stripped.length > 10;
    });

  const criteria = [];
  let index = 1;

  for (const line of lines) {
    const clean = line.replace(/^(\d+\.|\*|-|\+)\s*/, '').trim();
    if (clean.length < 12) continue;

    const questionText = rephraseCriterionToQuestion(clean);

    criteria.push({
      id: `crit-${index++}`,
      text: questionText,
      raw: clean
    });

    if (criteria.length >= 8) break;
  }

  if (criteria.length === 0) {
    criteria.push({
      id: 'crit-fallback',
      text: `Do you satisfy the official criteria: "${stripMarkdown(eligibilityMd).substring(0, 160)}..."?`,
      raw: stripMarkdown(eligibilityMd)
    });
  }

  return criteria;
}

function CriteriaEligibilityChecker({ scheme }) {
  const criteria = React.useMemo(() => {
    return parseEligibilityCriteria(scheme?.eligibility_md, scheme?.title);
  }, [scheme?.eligibility_md, scheme?.title]);

  const [answers, setAnswers] = useState({});
  const [evaluation, setEvaluation] = useState(null);

  const handleOptionChange = (criterionId, value) => {
    setAnswers(prev => ({ ...prev, [criterionId]: value }));
    setEvaluation(null);
  };

  const handleCheck = (e) => {
    e.preventDefault();

    const unanswered = criteria.filter(c => !answers[c.id]);
    if (unanswered.length > 0) {
      setEvaluation({
        error: `Please answer all ${criteria.length} criteria questions above before checking eligibility.`
      });
      return;
    }

    const failedCriteria = criteria.filter(c => answers[c.id] === 'no');

    if (failedCriteria.length === 0) {
      setEvaluation({
        eligible: true,
        message: 'You appear eligible for this scheme! You satisfy all stated eligibility criteria.',
        unmet: []
      });
    } else {
      setEvaluation({
        eligible: false,
        message: `You may not be eligible because you answered "No" to ${failedCriteria.length} requirement(s).`,
        unmet: failedCriteria.map(c => c.raw)
      });
    }
  };

  const handleReset = () => {
    setAnswers({});
    setEvaluation(null);
  };

  return (
    <form onSubmit={handleCheck} className="space-y-4 text-slate-800">
      <p className="text-xs text-slate-500 mb-2">
        Answer the official eligibility requirements below based on your personal situation:
      </p>

      <div className="space-y-2.5">
        {criteria.map((c, idx) => (
          <div
            key={c.id}
            className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start space-x-2.5 flex-1">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                {c.text}
              </p>
            </div>

            <div className="flex items-center space-x-4 pl-7 sm:pl-0 flex-shrink-0">
              <label className="inline-flex items-center space-x-1.5 cursor-pointer text-xs font-semibold text-slate-700 hover:text-emerald-600">
                <input
                  type="radio"
                  name={c.id}
                  value="yes"
                  checked={answers[c.id] === 'yes'}
                  onChange={() => handleOptionChange(c.id, 'yes')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                />
                <span>Yes</span>
              </label>

              <label className="inline-flex items-center space-x-1.5 cursor-pointer text-xs font-semibold text-slate-700 hover:text-rose-600">
                <input
                  type="radio"
                  name={c.id}
                  value="no"
                  checked={answers[c.id] === 'no'}
                  onChange={() => handleOptionChange(c.id, 'no')}
                  className="text-rose-600 focus:ring-rose-500 w-4 h-4 cursor-pointer"
                />
                <span>No</span>
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition shadow-2xs cursor-pointer"
        >
          Check Eligibility Result
        </button>

        {Object.keys(answers).length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
          >
            Clear answers
          </button>
        )}
      </div>

      {evaluation && (
        <div className={`p-4 rounded-xl border mt-4 ${
          evaluation.error
            ? 'bg-amber-50 border-amber-200 text-amber-900 text-xs font-medium'
            : evaluation.eligible
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          {evaluation.error ? (
            <p>{evaluation.error}</p>
          ) : (
            <div>
              <div className="flex items-center space-x-2 font-bold text-sm mb-1">
                <span>{evaluation.eligible ? '✅ Eligible' : '❌ Not Eligible'}</span>
              </div>
              <p className="text-xs leading-relaxed">{evaluation.message}</p>
              {evaluation.unmet && evaluation.unmet.length > 0 && (
                <div className="mt-2.5 pt-2.5 border-t border-rose-200 text-xs">
                  <span className="font-semibold block mb-1">Unmet criteria:</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {evaluation.unmet.map((u, i) => (
                      <li key={i}>{u}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </form>
  );
}

function TabNavigation({
  scheme,
  handleExplain,
  explain,
  explainLoading,
  handleChat,
  chatQuestion,
  setChatQuestion,
  chatLoading,
  chatResponse
}) {
  const [active, setActive] = useState('overview');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'eligibility', label: 'Eligibility' },
    { id: 'benefits', label: 'Benefits' },
    { id: 'application', label: 'Application Process' },
    { id: 'documents', label: 'Documents' }
  ];

  const handleTabSwitch = (tabId) => {
    if (isSpeaking && typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setActive(tabId);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const getActiveTabText = () => {
    switch (active) {
      case 'overview':
        return stripMarkdown(scheme.detailed_description_md || scheme.brief_description || '');
      case 'eligibility':
        return stripMarkdown(scheme.eligibility_md || '');
      case 'benefits':
        return stripMarkdown(scheme.benefits_md || '');
      case 'application':
        return stripMarkdown(scheme.application_process_md || '');
      case 'documents':
        return stripMarkdown(scheme.documents_md || '');
      default:
        return '';
    }
  };

  const toggleSpeech = () => {
    if (!speechSupported || typeof window === 'undefined') return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = getActiveTabText();
    if (!textToRead.trim()) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const renderContent = () => {
    switch (active) {
      case 'overview':
        return (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-2xs text-slate-700">
            {scheme.detailed_description_md && (
              <MarkdownRenderer markdown={scheme.detailed_description_md} />
            )}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {scheme.categories && scheme.categories.map((cat) => (
                <span key={cat} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md text-xs font-semibold">
                  {cat}
                </span>
              ))}
              {scheme.tags && scheme.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 bg-slate-50 text-slate-600 border border-slate-200 rounded-md text-xs">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 space-y-2">
              <Collapsible title="Explain Simply (AI Summary)" defaultOpen={false}>
                {explainLoading ? (
                  <Loader2 className="animate-spin w-5 h-5 text-indigo-600" />
                ) : (
                  <div>
                    {explain && (
                      <div className="text-slate-700 text-xs sm:text-sm">
                        <p className="mb-2">{explain.summary?.whatIsIt}</p>
                        {explain.summary?.keyBenefits && (
                          <ul className="list-disc list-inside mb-2 space-y-1">
                            {explain.summary.keyBenefits.map((b, i) => <li key={i}>{b}</li>)}
                          </ul>
                        )}
                      </div>
                    )}
                    <button onClick={handleExplain} className="mt-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer">
                      Get AI Summary
                    </button>
                  </div>
                )}
              </Collapsible>

              <Collapsible title="Can I Apply? (Rule-based Checker)" defaultOpen={false}>
                <CriteriaEligibilityChecker scheme={scheme} />
              </Collapsible>

              <Collapsible title="Ask AI About This Scheme" defaultOpen={false}>
                <form onSubmit={handleChat} className="flex flex-col space-y-2">
                  <textarea
                    rows={3}
                    placeholder="Ask a specific question about this scheme's documents, benefits, or age limits..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition"
                    value={chatQuestion}
                    onChange={e => setChatQuestion(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    disabled={chatLoading}
                    className="self-start px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition disabled:opacity-40 cursor-pointer"
                  >
                    {chatLoading ? 'Thinking…' : 'Ask Question'}
                  </button>
                </form>
                {chatResponse && (
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg text-slate-800 text-xs sm:text-sm mt-3 leading-relaxed">
                    {chatResponse.answer}
                  </div>
                )}
              </Collapsible>
            </div>
          </div>
        );
      case 'eligibility':
        return (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-2xs text-slate-700">
            {scheme.eligibility_md ? <MarkdownRenderer markdown={scheme.eligibility_md} /> : 'No specific eligibility details recorded.'}
          </div>
        );
      case 'benefits':
        return (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-2xs text-slate-700">
            {scheme.benefits_md ? <MarkdownRenderer markdown={scheme.benefits_md} /> : 'No specific benefits details recorded.'}
          </div>
        );
      case 'application':
        return (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-2xs text-slate-700">
            {scheme.application_process_md ? <MarkdownRenderer markdown={scheme.application_process_md} /> : 'No application steps recorded.'}
          </div>
        );
      case 'documents':
        return (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-2xs text-slate-700">
            {scheme.documents_md ? <MarkdownRenderer markdown={scheme.documents_md} /> : 'No specific documents list recorded.'}
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <nav className="flex space-x-1.5 overflow-x-auto pb-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabSwitch(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition ${
                active === tab.id
                  ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {speechSupported && (
          <button
            onClick={toggleSpeech}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isSpeaking
                ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            title={isSpeaking ? 'Stop reading' : 'Read aloud'}
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-slate-600" />}
            <span>{isSpeaking ? 'Stop Reading' : 'Read Aloud'}</span>
          </button>
        )}
      </div>
      {renderContent()}
    </div>
  );
}

export { SchemeDetails };
