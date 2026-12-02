'use client';
import { useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('لطفاً فیلدهای ضروری را پر کنید');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      toast.success('پیام شما با موفقیت ارسال شد ✅');
      setForm({ name: '', email: '', subject: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-8">
      <h2 className="text-xl font-black mb-6">ارسال پیام</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">نام و نام خانوادگی *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">ایمیل *</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold mb-1.5">موضوع</label>
          <input type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
            className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1.5">پیام *</label>
          <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
            rows={5} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full h-12 rounded-xl bg-linear-to-r from-blue-500 to-cyan-500 text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50">
          <Send className="w-4 h-4" /> {loading ? 'در حال ارسال...' : 'ارسال پیام'}
        </button>
      </form>
    </div>
  );
}