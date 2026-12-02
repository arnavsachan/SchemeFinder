import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SchemeCard from './components/SchemeCard';
import useLocalStorage from './hooks/useLocalStorage';

export default function FindSchemes() {
  // Load saved profile (if any)
  const [savedProfile] = useLocalStorage('userInfo', {});

  const emptyForm = {
    age: '',
    state: '',
    category: '',
    occupation: '',
    gender: '',
    income: ''
  };


  const navigate = useNavigate();
  // State declarations

  const [form, setForm] = useState(emptyForm);
  const [useSaved, setUseSaved] = useState(false);
  // Populate form when user opts to use saved profile
  useEffect(() => {
    if (useSaved && savedProfile) {
      const normalizeIncome = (inc) => {
        if (!inc) return '';
        if (inc === 'below_1') return 'Below ₹1 Lakh';
        if (inc === '1_3') return '₹1-3 Lakh';
        if (inc === '3_5') return '₹3-5 Lakh';
        if (inc === '5_10') return '₹5-10 Lakh';
        if (inc === 'above_10') return 'Above ₹10 Lakh';
        return inc;
      };

      setForm({
        age: savedProfile.age || '',
        state: savedProfile.state || '',
        category: savedProfile.category || '',
        occupation: savedProfile.occupation || '',
        gender: savedProfile.gender || '',
        income: normalizeIncome(savedProfile.income)
      });
    } else {
      setForm(emptyForm);
    }
  }, [useSaved, savedProfile]);
  const [results, setResults] = useState([]);
  const [visibleCount, setVisibleCount] = useState(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form validation
  const requiredFieldsFilled = form.age && form.state && form.category && form.occupation && form.income;
  const ageValid = Number(form.age) >= 0 && Number(form.age) <= 120;
  const isFormValid = requiredFieldsFilled && ageValid;

  // Validation messages
  const validationMessage = !requiredFieldsFilled
    ? 'Please fill in all required fields (Age, State, Category, Occupation, Income).'
    : (!ageValid ? 'Age must be between 0 and 120.' : '');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setForm(emptyForm);
    setUseSaved(false);
    setResults([]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('HandleSubmit called with form data:', form);
    setLoading(true);
    setError('');
    console.log('Starting fetch to /api/schemes/match');
    try {
      const response = await fetch('/api/schemes/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      console.log('Fetch response status:', response.status, 'ok?', response.ok);
      if (!response.ok) throw new Error('Failed to fetch matches');
      const data = await response.json();
      console.log('Raw response JSON:', data);
      // API returns an object with a 'schemes' array (may also have 'results' for compatibility)
      const schemesArray = data.schemes || data.results || [];
      const sorted = schemesArray.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
      setResults(sorted);
      setVisibleCount(12);
      console.log('Results state set to', sorted);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  console.log('Render: results length', results.length);
  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50 text-slate-900">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-outfit mb-1">
          Find Eligible Schemes
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Answer a few quick questions to discover tailor-made central and state government benefits for you.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setUseSaved(true)}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
            useSaved
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Use saved profile
        </button>
        <button
          type="button"
          onClick={() => setUseSaved(false)}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
            !useSaved
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Enter details manually
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          Reset
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="age" className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
            <input
              type="number"
              name="age"
              id="age"
              placeholder="e.g. 28"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition"
              value={form.age}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="gender" className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
            <select
              name="gender"
              id="gender"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition cursor-pointer"
              value={form.gender}
              onChange={handleChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other/Prefer not to say">Other/Prefer not to say</option>
            </select>
          </div>
          <div>
            <label htmlFor="state" className="block text-xs font-semibold text-slate-700 mb-1">State / Union Territory</label>
            <select
              name="state"
              id="state"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition cursor-pointer"
              value={form.state}
              onChange={handleChange}
              required
            >
              <option value="">Select state</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                <option value="Assam">Assam</option>
                <option value="Bihar">Bihar</option>
                <option value="Chhattisgarh">Chhattisgarh</option>
                <option value="Delhi">Delhi</option>
                <option value="Goa">Goa</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Haryana">Haryana</option>
                <option value="Himachal Pradesh">Himachal Pradesh</option>
                <option value="Jharkhand">Jharkhand</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Kerala">Kerala</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Manipur">Manipur</option>
                <option value="Meghalaya">Meghalaya</option>
                <option value="Mizoram">Mizoram</option>
                <option value="Nagaland">Nagaland</option>
                <option value="Odisha">Odisha</option>
                <option value="Punjab">Punjab</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Sikkim">Sikkim</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Telangana">Telangana</option>
                <option value="Tripura">Tripura</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Uttarakhand">Uttarakhand</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                <option value="Chandigarh">Chandigarh</option>
                <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
                <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                <option value="Ladakh">Ladakh</option>
                <option value="Lakshadweep">Lakshadweep</option>
                <option value="Puducherry">Puducherry</option>
            </select>
          </div>
          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">Caste / Social Category</label>
            <select
              name="category"
              id="category"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition cursor-pointer"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">Select category</option>
              <option value="General">General</option>
              <option value="OBC">OBC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="Minority">Minority</option>
              <option value="EWS">EWS</option>
            </select>
          </div>
          <div>
            <label htmlFor="occupation" className="block text-xs font-semibold text-slate-700 mb-1">Current Occupation</label>
            <select
              name="occupation"
              id="occupation"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition cursor-pointer"
              value={form.occupation}
              onChange={handleChange}
            >
              <option value="">Select occupation</option>
              <option value="Student">Student</option>
              <option value="Farmer">Farmer</option>
              <option value="Self-Employed/Business">Self-Employed / Business</option>
              <option value="Salaried">Salaried (Private / Govt)</option>
              <option value="Unemployed">Unemployed</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="income" className="block text-xs font-semibold text-slate-700 mb-1">Annual Family Income</label>
            <select
              name="income"
              id="income"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition cursor-pointer"
              value={form.income}
              onChange={handleChange}
            >
              <option value="">Select income</option>
              <option value="No Income / Not Earning">No Income / Not Earning</option>
              <option value="Below ₹1 Lakh">Below ₹1 Lakh</option>
              <option value="₹1-3 Lakh">₹1-3 Lakh</option>
              <option value="₹3-5 Lakh">₹3-5 Lakh</option>
              <option value="₹5-10 Lakh">₹5-10 Lakh</option>
              <option value="Above ₹10 Lakh">Above ₹10 Lakh</option>
            </select>
          </div>
        </div>
      <button
        type="submit"
        className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-lg disabled:opacity-40 transition shadow-xs cursor-pointer"
        disabled={!isFormValid || loading}
      >
        {loading ? 'Analyzing Eligibility...' : 'Find Matching Schemes'}
      </button>
      </form>

      {validationMessage && !loading && (
        <p className="text-red-600 text-sm mb-4 font-medium">{validationMessage}</p>
      )}
      {error && !loading && (
        <p className="text-red-600 text-sm mb-4 font-medium">{error}</p>
      )}

      {/* Render matched schemes if any */}
      {results.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-outfit">
              Matched Schemes ({results.length})
            </h2>
            <span className="text-xs text-slate-500 font-medium">Sorted by highest match score</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.slice(0, visibleCount).map((item) => {
              const scheme = item?.scheme || item;
              if (!scheme || !scheme.slug) return null;
              const matchScore = item.matchScore ?? item.scheme?.matchScore;
              return (
                <SchemeCard key={scheme.slug} scheme={scheme} matchScore={matchScore} />
              );
            })}
          </div>

          {visibleCount < results.length && (
            <div className="text-center mt-8">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs rounded-lg transition shadow-2xs cursor-pointer"
              >
                Load More Schemes ({results.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
