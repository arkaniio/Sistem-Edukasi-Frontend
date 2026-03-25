'use client';
import { useEffect, useState } from 'react';
import { Upload, Download, FileText, Award, Calendar, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../../store/auth';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ResultsPage() {
  const { user } = useAuthStore();
  const [erapor, setErapor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'STUDENT') {
      const fetchErapor = async () => {
        try {
          const { data } = await api.get('/results/erapor');
          setErapor(data);
        } catch (err) {
          toast.error('Failed to load report data');
        } finally {
          setLoading(false);
        }
      };
      fetchErapor();
    } else {
      setLoading(false);
    }
  }, [user]);

  const downloadPDF = () => {
    if (!erapor) return;
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('SISTEM EDUKASI PEMBELAJARAN', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text('OFFICIAL ACADEMIC DIGITAL REPORT (E-RAPOR)', 105, 30, { align: 'center' });

    // Student Info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('STUDENT INFORMATION', 14, 55);
    doc.setFontSize(10);
    doc.text(`Name: ${erapor.studentInfo.name}`, 14, 65);
    doc.text(`Class: ${erapor.studentInfo.class}`, 14, 72);
    doc.text(`NISN: ${erapor.studentInfo.nisn}`, 14, 79);
    doc.text(`Date of Issue: ${new Date().toLocaleDateString()}`, 14, 86);

    // Academic Table
    doc.setFontSize(14);
    doc.text('ACADEMIC PERFORMANCE', 14, 100);
    autoTable(doc, {
      startY: 105,
      head: [['Subject', 'Average Score', 'Status']],
      body: erapor.academicPerformance.map((p: any) => [
        p.subject,
        p.avg.toFixed(2),
        p.avg >= 75 ? 'PASSED' : 'REMEDIAL'
      ]),
      headStyles: { fillColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    // Attendance
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text('ATTENDANCE SUMMARY', 14, finalY);
    doc.setFontSize(10);
    doc.text(`Total School Days: ${erapor.attendance.total}`, 14, finalY + 10);
    doc.text(`Days Present: ${erapor.attendance.present}`, 14, finalY + 17);
    doc.text(`Attendance Rate: ${erapor.attendance.percentage.toFixed(1)}%`, 14, finalY + 24);

    // Footer / Signature Area
    const footerY = 260;
    doc.setDrawColor(200, 200, 200);
    doc.line(14, footerY, 70, footerY);
    doc.line(140, footerY, 196, footerY);
    doc.text('School Principal', 30, footerY + 5);
    doc.text('Parent/Guardian', 155, footerY + 5);

    doc.save(`E-Rapor_${erapor.studentInfo.name.replace(/\s+/g, '_')}.pdf`);
    toast.success('E-Rapor downloaded successfully!');
  };

  if (loading) return <div className="flex items-center justify-center p-20 text-slate-400">Loading academic data...</div>;

  if (user?.role === 'STUDENT') {
    if (!erapor) return <div className="text-center p-20 italic text-slate-400">Academic records not found.</div>;
    
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Digital E-Rapor</h1>
            <p className="text-sm text-slate-500 mt-1">Official academic performance and attendance report</p>
          </div>
          <button onClick={downloadPDF} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-xl shadow-slate-200 hover:bg-black transition-all flex items-center gap-2 active:scale-95">
            <Download size={18} /> Download PDF
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Award size={24} className="text-indigo-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global GPA</p>
              <h3 className="text-xl font-bold text-slate-900">
                {(erapor.academicPerformance.reduce((acc: number, curr: any) => acc + curr.avg, 0) / (erapor.academicPerformance.length || 1)).toFixed(2)}
              </h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 size={24} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Attendance</p>
              <h3 className="text-xl font-bold text-slate-900">{erapor.attendance.percentage.toFixed(1)}%</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
               <FileText size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Subjects</p>
              <h3 className="text-xl font-bold text-slate-900">{erapor.academicPerformance.length}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
             <h2 className="font-bold text-slate-900">Academic Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-left text-sm">
                <thead className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                   <tr>
                      <th className="px-6 py-4">Subject</th>
                      <th className="px-6 py-4">Average Grade</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Indicator</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {erapor.academicPerformance.map((p: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50/30 transition-colors">
                         <td className="px-6 py-4 font-semibold text-slate-700">{p.subject}</td>
                         <td className="px-6 py-4 font-bold text-slate-900">{p.avg.toFixed(1)}</td>
                         <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.avg >= 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                               {p.avg >= 75 ? 'COMPETENT' : 'IMPROVEMENT NEEDED'}
                            </span>
                         </td>
                         <td className="px-6 py-4">
                            <div className="w-24 bg-slate-100 h-1.5 rounded-full ml-auto overflow-hidden">
                               <div className={`h-full rounded-full ${p.avg >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${Math.min(p.avg, 100)}%` }}></div>
                            </div>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        </div>
      </div>
    );
  }

  // TEACHER VIEW
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Results Management</h1>
        <p className="text-sm text-slate-500 mt-1">Upload student results by class and subject</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button className="px-4 py-2 border-b-2 border-slate-900 font-medium text-sm text-slate-900">CSV Upload</button>
        <button className="px-4 py-2 text-sm text-slate-500 font-medium hover:text-slate-700">Manual Entry</button>
        <button className="px-4 py-2 text-sm text-slate-500 font-medium hover:text-slate-700">Student Results</button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2"><Upload size={20} /> Upload Results via CSV</h2>
          <p className="text-sm text-slate-500 mt-1">Upload student results using a CSV file. Ensure your file includes columns: Student ID, Student Name, Score.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Select Class</label>
            <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500">
              <option>Choose a class</option>
              <option>Primary 4A</option>
              <option>Primary 4B</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Select Subject</label>
            <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 outline-none focus:border-slate-500">
              <option>Choose a subject</option>
              <option>Mathematics</option>
              <option>English Language</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Upload CSV File</label>
          <div className="flex items-center gap-4">
            <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 text-sm font-medium hover:bg-blue-100 transition-colors">
              Choose File
            </button>
            <span className="text-sm text-slate-500">No file chosen</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">Accepted format: CSV files only. Maximum file size: 10MB.</p>
        </div>

        <div className="flex gap-3 pt-4">
          <button className="px-6 py-2.5 bg-slate-600 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors flex items-center gap-2">
            <Upload size={16} /> Upload Results
          </button>
          <button className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2">
            <Download size={16} /> Download Template
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8">
        <h2 className="text-lg font-semibold mb-1">Recent Results</h2>
        <p className="text-sm text-slate-500 mb-6">Previously uploaded results for your classes</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-y border-slate-200">
              <tr>
                <th className="px-4 py-3 font-medium">Class</th>
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Students</th>
                <th className="px-4 py-3 font-medium">Upload Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { class: 'Primary 4A', sub: 'Mathematics', std: 32, date: '2023-12-10', status: 'published' },
                { class: 'Primary 4B', sub: 'English Language', std: 28, date: '2023-12-09', status: 'draft' },
                { class: 'Primary 5A', sub: 'Basic Science', std: 25, date: '2023-12-08', status: 'published' }
              ].map((row, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-4">{row.class}</td>
                  <td className="px-4 py-4">{row.sub}</td>
                  <td className="px-4 py-4">{row.std}</td>
                  <td className="px-4 py-4">{row.date}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${row.status === 'published' ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600'}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button className="text-slate-800 hover:text-black font-semibold">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

