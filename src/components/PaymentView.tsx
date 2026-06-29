import React, { useState } from 'react';
import { CreditCard, QrCode, Copy, Check, Upload, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface PaymentViewProps {
  settings: WebsiteSettings;
  totalFare: number;
  onPaymentSubmit: (utr: string, screenshot?: string) => void;
  onCancel: () => void;
}

export default function PaymentView({ settings, totalFare, onPaymentSubmit, onCancel }: PaymentViewProps) {
  const [selectedMethod, setSelectedMethod] = useState<'GPay' | 'PhonePe' | 'Paytm'>('GPay');
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [screenshotName, setScreenshotName] = useState('');
  const [screenshotBase64, setScreenshotBase64] = useState<string>('');

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(settings.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setScreenshotName(file.name);
      
      // Convert to base64 for mockup upload
      const reader = new FileReader();
      reader.onload = () => {
        setScreenshotBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!utr.trim()) {
      alert('Please enter your 12-digit UPI Transaction / UTR Number');
      return;
    }
    if (utr.trim().length < 8) {
      alert('Please enter a valid Transaction / UTR reference number');
      return;
    }
    onPaymentSubmit(utr.trim(), screenshotBase64 || undefined);
  };

  return (
    <div className="w-full max-w-4xl mx-auto backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 text-white text-left">
      
      {/* LEFT COLUMN: QR CODE & DETAILS (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        <div>
          <span className="text-[10px] bg-gold-400/10 text-gold-400 font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-gold-400/20">
            Secure Payment Gateway
          </span>
          <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-3">Scan & Pay securely via UPI</h3>
          <p className="text-xs text-gray-400">Complete the transaction inside your banking app and submit your UTR reference below</p>
        </div>

        {/* UPI APP PICKER */}
        <div className="grid grid-cols-3 gap-3">
          {(['GPay', 'PhonePe', 'Paytm'] as const).map((method) => {
            const isSelected = selectedMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => setSelectedMethod(method)}
                className={`py-3 rounded-xl border font-sans text-xs font-bold transition flex flex-col items-center justify-center space-y-1.5 cursor-pointer ${isSelected ? 'border-gold-500 bg-white/15 text-gold-400 shadow-lg' : 'border-white/10 bg-white/5 hover:border-white/20 text-gray-400 hover:text-white'}`}
              >
                <span className="text-base">
                  {method === 'GPay' && '📱'}
                  {method === 'PhonePe' && '💜'}
                  {method === 'Paytm' && '🔵'}
                </span>
                <span>{method}</span>
              </button>
            );
          })}
        </div>

        {/* ADMIN CONFIG PAY TO / UPI ID */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-400 font-semibold uppercase">Pay To</span>
            <span className="font-extrabold text-white">{settings.upiName}</span>
          </div>
          
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-400 font-semibold uppercase">UPI ID</span>
            <div className="flex items-center space-x-1">
              <span className="font-mono font-bold text-white">{settings.upiId}</span>
              <button
                type="button"
                onClick={handleCopyUPI}
                className="p-1 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-gold-400 transition cursor-pointer"
                title="Copy UPI ID"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
          </div>
        </div>

        {/* INSTRUCTIONS */}
        <div className="space-y-2 text-xs text-gray-300">
          <h4 className="font-bold text-gold-400 flex items-center space-x-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-gold-400" />
            <span>Payment Instructions</span>
          </h4>
          <ol className="list-decimal pl-4 space-y-1.5 text-gray-300">
            <li>Open GPay, PhonePe, Paytm, or any UPI app.</li>
            <li>Scan the QR code on the right or copy the UPI ID above.</li>
            <li>Enter the exact amount: <span className="font-extrabold text-white">₹{totalFare}</span>.</li>
            <li>Confirm transaction & copy the <span className="font-bold">12-digit UTR/Ref Number</span>.</li>
            <li>Paste UTR inside the form and click <span className="font-semibold">"I've Paid"</span>.</li>
          </ol>
        </div>
      </div>

      {/* RIGHT COLUMN: QR DISPLAY & FORM (5 cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-8">
        
        {/* QR CODE PREVIEW */}
        <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-2xl border border-white/10 mb-6">
          <div className="h-44 w-44 bg-white p-3 rounded-xl border border-gray-200 shadow-inner flex items-center justify-center">
            <img 
              src={settings.upiQrCode} 
              alt="UPI Payment QR Code" 
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Scan with any UPI App</span>
          <span className="text-xs font-black text-white mt-1">Amount: ₹{totalFare}</span>
        </div>

        {/* UTR & SCREENSHOT FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">
              Enter UPI Transaction / UTR Number
            </label>
            <input
              type="text"
              required
              value={utr}
              onChange={(e) => setUtr(e.target.value.replace(/[^0-9a-zA-Z]/g, ''))}
              placeholder="e.g. 12-digit number 31456201..."
              className="w-full text-xs font-mono font-semibold text-white bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:bg-white/10 placeholder-gray-500"
            />
          </div>

          {/* SCREENSHOT FILE UPLOAD */}
          <div>
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">
              Upload Screenshot (Optional)
            </label>
            <div className="relative border border-dashed border-white/20 hover:border-gold-400 bg-white/5 hover:bg-white/10 rounded-xl p-3 text-center transition cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
              />
              <div className="flex items-center justify-center space-x-2">
                <Upload className="h-4 w-4 text-gray-400" />
                <span className="text-xs font-medium text-gray-400 truncate">
                  {screenshotName || 'Choose file...'}
                </span>
              </div>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="space-y-2 pt-4">
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-gold-400 hover:bg-gold-500 text-gray-950 font-sans text-xs font-bold tracking-wider uppercase transition flex items-center justify-center space-x-2 cursor-pointer shadow-md"
            >
              <CheckCircle2 className="h-4 w-4 text-gray-950" />
              <span>I've Paid</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full text-xs font-bold text-gray-400 hover:text-white py-1.5 transition text-center cursor-pointer"
            >
              Cancel & Choose Seats
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
