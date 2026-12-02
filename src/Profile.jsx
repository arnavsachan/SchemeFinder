import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useLocalStorage from './hooks/useLocalStorage';
import SchemeCard from "./components/SchemeCard";
import { Heart } from 'lucide-react';

export default function Profile() {
  // LocalStorage hooks
  const [userInfo, setUserInfo] = useLocalStorage('userInfo', {});
  const [likedSchemes, setLikedSchemes] = useLocalStorage('likedSchemes', []);
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage('recentlyViewed', []);



  // Form state (prepopulate from userInfo)
  const [form, setForm] = useState({
    name: userInfo?.name || '',
    age: userInfo?.age || '',
    income: userInfo?.income || '',
    state: userInfo?.state || '',
    occupation: userInfo?.occupation || '',
    category: userInfo?.category || '',
    gender: userInfo?.gender || ''
  });

  const [validationError, setValidationError] = useState('');
  const [showToast, setShowToast] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Calculate completion percentage (7 fields total)
  const completedFields = ['name','age','income','state','occupation','category','gender'].filter(f => form[f] && form[f].toString().trim() !== '').length;
  const completionPercent = Math.round((completedFields / 7) * 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Required fields: name, state
    if (!form.name.trim() || !form.state.trim()) {
      setValidationError('Name and State are required.');
      return;
    }
    // Optional numeric validation
    if (form.age && (Number(form.age) < 0 || Number(form.age) > 120)) {
      setValidationError('Age must be between 0 and 120.');
      return;
    }
    if (form.income && Number(form.income) < 0) {
      setValidationError('Income must be non‑negative.');
      return;
    }
    setValidationError('');
    setUserInfo(form);
    // Show toast confirmation
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Fetch scheme objects for liked and recent lists
  const [likedDetails, setLikedDetails] = useState([]);
  const [recentDetails, setRecentDetails] = useState([]);

  const fetchSchemes = async (slugs) => {
    try {
      const promises = slugs.map((s) => fetch(`/api/schemes/${s}`).then((r) => r.ok ? r.json() : null));
      const results = await Promise.all(promises);
      return results.filter(Boolean);
    } catch {
      return [];
    }
  };

  useEffect(() => {
    if (likedSchemes.length) {
      fetchSchemes(likedSchemes).then(setLikedDetails);
    } else {
      setLikedDetails([]);
    }
  }, [likedSchemes]);

  useEffect(() => {
    if (recentlyViewed.length) {
      fetchSchemes(recentlyViewed).then(setRecentDetails);
    } else {
      setRecentDetails([]);
    }
  }, [recentlyViewed]);

  // Heart toggle helper for profile list
  const toggleLike = (slug) => {
    if (likedSchemes.includes(slug)) {
      setLikedSchemes(likedSchemes.filter((s) => s !== slug));
    } else {
      setLikedSchemes([...likedSchemes, slug]);
    }
  };  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <span>✓ Profile saved successfully!</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-outfit mb-1">
          My Saved Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Save your citizen profile once to automatically populate filters and check eligibility.
        </p>
      </div>

      {/* Completion Meter */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-700">Profile Completion ({completedFields}/7 fields)</span>
          <span className="text-xs font-bold text-indigo-600">{completionPercent}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4 mb-8">
        <h2 className="text-base font-bold text-slate-900 font-outfit border-b border-slate-100 pb-2">
          Personal Information
        </h2>

        {validationError && (
          <p className="text-red-600 text-xs font-semibold">{validationError}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
            <input
              type="text"
              name="name"
              id="name"
              placeholder="e.g. Ramesh Kumar"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="age" className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
            <input
              type="number"
              name="age"
              id="age"
              placeholder="e.g. 25"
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
            <label htmlFor="state" className="block text-xs font-semibold text-slate-700 mb-1">State / UT *</label>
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
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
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
            <label htmlFor="occupation" className="block text-xs font-semibold text-slate-700 mb-1">Occupation</label>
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
              <option value="Salaried">Salaried</option>
              <option value="Unemployed">Unemployed</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="income" className="block text-xs font-semibold text-slate-700 mb-1">Annual Income</label>
            <select
              name="income"
              id="income"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white transition cursor-pointer"
              value={form.income}
              onChange={handleChange}
            >
              <option value="">Select income bracket</option>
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
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition shadow-xs cursor-pointer"
        >
          Save Profile
        </button>
      </form>

      {/* Liked Schemes Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-900 font-outfit mb-3 flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
          Saved Schemes ({likedDetails.length})
        </h2>
        {likedDetails.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {likedDetails.map((scheme) => (
              <SchemeCard key={scheme.slug} scheme={scheme} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center shadow-2xs">
            <p className="text-xs text-slate-500">No saved schemes yet. Click the heart icon on any scheme to bookmark it here.</p>
          </div>
        )}
      </div>

      {/* Recently Viewed Section */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 font-outfit mb-3">
          Recently Viewed ({recentDetails.length})
        </h2>
        {recentDetails.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentDetails.map((scheme) => (
              <SchemeCard key={scheme.slug} scheme={scheme} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center shadow-2xs">
            <p className="text-xs text-slate-500">No recently viewed schemes yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
