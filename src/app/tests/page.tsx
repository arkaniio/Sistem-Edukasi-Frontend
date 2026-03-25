import { Settings, PlusCircle } from 'lucide-react';

export default function CBTManagementPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">CBT Management</h1>
        <p className="text-sm text-slate-500 mt-1">Create and schedule computer-based tests for your students</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button className="px-4 py-2 border-b-2 border-slate-900 font-medium text-sm text-slate-900">Create Test</button>
        <button className="px-4 py-2 text-sm text-slate-500 font-medium hover:text-slate-700">Manage Tests</button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2"><Settings size={20} className="text-slate-600"/> Test Details</h2>
          <p className="text-sm text-slate-500 mt-1">Configure basic test information and settings</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Test Title</label>
            <input type="text" placeholder="e.g., Mathematics Mid-Term Test" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Duration (minutes)</label>
            <input type="number" defaultValue={60} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Select Class</label>
            <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500 text-slate-500">
              <option>Choose a class</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Select Subject</label>
            <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500 text-slate-500">
              <option>Choose a subject</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Test Instructions</label>
          <textarea rows={3} placeholder="Enter instructions for students..." className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500"></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Scheduled Date</label>
            <input type="date" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500 text-slate-400" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Scheduled Time</label>
            <input type="time" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500 text-slate-400" />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">Shuffle Questions</p>
              <p className="text-xs text-slate-500">Randomize question order for each student</p>
            </div>
            <div className="w-10 h-6 bg-slate-900 rounded-full flex items-center p-1 justify-end cursor-pointer">
              <div className="w-4 h-4 rounded-full bg-white"></div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">Show Results Immediately</p>
              <p className="text-xs text-slate-500">Students see results after completion</p>
            </div>
            <div className="w-10 h-6 bg-slate-900 rounded-full flex items-center p-1 justify-end cursor-pointer">
              <div className="w-4 h-4 rounded-full bg-white"></div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">Allow Retakes</p>
              <p className="text-xs text-slate-500">Students can retake the test</p>
            </div>
            <div className="w-10 h-6 bg-slate-200 rounded-full flex items-center p-1 justify-start cursor-pointer hover:bg-slate-300 transition-colors">
              <div className="w-4 h-4 rounded-full bg-white shadow-sm"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2"><PlusCircle size={20} className="text-slate-600"/> Questions (1)</h2>
            <p className="text-sm text-slate-500 mt-1">Add multiple-choice questions for your test</p>
          </div>
          <p className="text-sm font-medium text-slate-600">Total Points: 1</p>
        </div>

        <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 text-base">Question 1</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-700">Points:</span>
              <input type="number" defaultValue={1} className="w-16 border border-slate-300 rounded-lg p-1.5 text-center text-sm bg-white outline-none focus:border-slate-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
