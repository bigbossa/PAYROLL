import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Printer } from 'lucide-react';
import { getThaiBahtText, formatCurrency } from './lib/utils';

interface WorkItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}

export default function App() {
  const [factory, setFactory] = useState('A');
  const [contractorName, setContractorName] = useState('นางสาวสุภาวดี เพชรสวัสดิ์');
  const [period, setPeriod] = useState('23/8/64-5/9/64');
  const [items, setItems] = useState<WorkItem[]>([
    { id: '1', description: 'ค่าแรง เทคานเสา 0.20x0.20 @ 610.00', quantity: 6.79, unit: 'คิว', unitPrice: 610.00 },
    { id: '2', description: 'ค่าแรง เสาเข็ม I-0.22x0.22 m. (มอก)', quantity: 154.00, unit: 'เมตร', unitPrice: 18.00 },
  ]);
  
  const [hasVat, setHasVat] = useState(false);
  const [hasWht, setHasWht] = useState(true);
  const [hasRetention, setHasRetention] = useState(true);
  const [whtPercent, setWhtPercent] = useState(3);
  const [retentionPercent, setRetentionPercent] = useState(5);
  const [billingNo, setBillingNo] = useState('');
  const [billingDeduction, setBillingDeduction] = useState(0);

  const handleAddItem = () => {
    setItems([...items, { id: Date.now().toString(), description: '', quantity: 1, unit: 'เมตร', unitPrice: 0 }]);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleItemChange = (id: string, field: keyof WorkItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0), [items]);
  const vatAmount = useMemo(() => hasVat ? subtotal * 0.07 : 0, [subtotal, hasVat]);
  const totalWithVat = subtotal + vatAmount;
  const whtAmount = useMemo(() => hasWht ? totalWithVat * (whtPercent / 100) : 0, [totalWithVat, hasWht, whtPercent]);
  const retentionAmount = useMemo(() => hasRetention ? totalWithVat * (retentionPercent / 100) : 0, [totalWithVat, hasRetention, retentionPercent]);
  const netTotal = totalWithVat - whtAmount - retentionAmount - billingDeduction;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] p-4 md:p-6 font-sans flex flex-col lg:flex-row gap-6">
      {/* Form Section (Hidden on Print) */}
      <div className="no-print w-full lg:w-1/2 xl:w-5/12 flex flex-col gap-5 max-h-screen overflow-y-auto pb-8 pr-2">
        <header className="flex items-center justify-between mb-2">
          <div className="text-2xl font-extrabold text-[#3182ce] flex items-center gap-2">
            PAYROLL.AI 
            <span className="font-light text-base text-[#718096] border-l border-[#e2e8f0] pl-3 ml-1">ระบบคิดค่าแรง</span>
          </div>
          <button onClick={handlePrint} className="flex items-center gap-2 bg-[#3182ce] hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl transition-colors font-semibold shadow-sm">
            <Printer size={18} /> พิมพ์
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* ข้อมูลทั่วไป Card */}
          <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] shadow-sm flex flex-col md:col-span-2">
            <h2 className="text-sm font-semibold uppercase text-[#718096] mb-4 tracking-wide">ข้อมูลทั่วไป</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#1a202c] mb-1.5">หน่วยงานโรง</label>
                <input type="text" value={factory} onChange={e => setFactory(e.target.value)} className="w-full border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#3182ce] outline-none transition-shadow" />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#1a202c] mb-1.5">รอบการผลิต</label>
                <input type="text" value={period} onChange={e => setPeriod(e.target.value)} className="w-full border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#3182ce] outline-none transition-shadow" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[13px] font-medium text-[#1a202c] mb-1.5">ผู้รับเหมา</label>
                <input type="text" value={contractorName} onChange={e => setContractorName(e.target.value)} className="w-full border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#3182ce] outline-none transition-shadow" />
              </div>
            </div>
          </div>

          {/* รายการงาน Card */}
          <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] shadow-sm flex flex-col md:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold uppercase text-[#718096] tracking-wide">รายการงาน</h2>
              <button onClick={handleAddItem} className="text-[#3182ce] hover:text-blue-800 flex items-center gap-1 text-sm font-semibold bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
                <Plus size={16} /> เพิ่มรายการ
              </button>
            </div>
            
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.id} className="p-4 border border-[#e2e8f0] rounded-xl bg-[#f8fafc] relative group transition-colors hover:border-blue-200">
                  <button onClick={() => handleRemoveItem(item.id)} className="absolute top-3 right-3 text-red-400 hover:text-[#e53e3e] bg-white rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={14} />
                  </button>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#718096] mb-1">รายการ {index + 1}</label>
                      <input type="text" value={item.description} onChange={e => handleItemChange(item.id, 'description', e.target.value)} className="w-full border border-[#e2e8f0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3182ce] transition-shadow" placeholder="รายละเอียดงาน" />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[12px] font-medium text-[#718096] mb-1">จำนวน</label>
                        <input type="number" value={item.quantity} onChange={e => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)} className="w-full border border-[#e2e8f0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3182ce] transition-shadow" />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#718096] mb-1">หน่วย</label>
                        <input type="text" value={item.unit} onChange={e => handleItemChange(item.id, 'unit', e.target.value)} className="w-full border border-[#e2e8f0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3182ce] transition-shadow" />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#718096] mb-1">ราคา/หน่วย</label>
                        <input type="number" value={item.unitPrice} onChange={e => handleItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)} className="w-full border border-[#e2e8f0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3182ce] transition-shadow" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* การหักเงิน/ภาษี Card */}
          <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] shadow-sm flex flex-col">
            <h2 className="text-sm font-semibold uppercase text-[#718096] mb-4 tracking-wide">การหักเงิน/ภาษี</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                <input type="checkbox" checked={hasVat} onChange={e => setHasVat(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#3182ce] focus:ring-[#3182ce]" />
                <span className="text-[13px] font-medium text-[#1a202c]">คิด VAT 7%</span>
              </label>
              
              <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg transition-colors">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={hasWht} onChange={e => setHasWht(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#3182ce] focus:ring-[#3182ce]" />
                  <span className="text-[13px] font-medium text-[#1a202c]">หัก ภาษี ณ ที่จ่าย</span>
                </label>
                {hasWht && (
                  <div className="flex items-center gap-1.5">
                    <input type="number" value={whtPercent} onChange={e => setWhtPercent(parseFloat(e.target.value) || 0)} className="w-14 border border-[#e2e8f0] rounded-md px-2 py-1 text-sm text-center outline-none focus:ring-2 focus:ring-[#3182ce]" />
                    <span className="text-[13px] text-[#718096]">%</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg transition-colors">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={hasRetention} onChange={e => setHasRetention(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#3182ce] focus:ring-[#3182ce]" />
                  <span className="text-[13px] font-medium text-[#1a202c]">หัก เงินประกันผลงาน</span>
                </label>
                {hasRetention && (
                  <div className="flex items-center gap-1.5">
                    <input type="number" value={retentionPercent} onChange={e => setRetentionPercent(parseFloat(e.target.value) || 0)} className="w-14 border border-[#e2e8f0] rounded-md px-2 py-1 text-sm text-center outline-none focus:ring-2 focus:ring-[#3182ce]" />
                    <span className="text-[13px] text-[#718096]">%</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-[#e2e8f0] space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-[#718096] mb-1">หัก ใบวางบิลเลขที่</label>
                <input type="text" value={billingNo} onChange={e => setBillingNo(e.target.value)} className="w-full border border-[#e2e8f0] rounded-lg px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3182ce]" placeholder="ระบุเลขที่บิล" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#718096] mb-1">จำนวนเงินที่หัก</label>
                <input type="number" value={billingDeduction} onChange={e => setBillingDeduction(parseFloat(e.target.value) || 0)} className="w-full border border-[#e2e8f0] rounded-lg px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3182ce]" />
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-[#3182ce] rounded-2xl p-6 shadow-md flex flex-col items-center justify-center text-white text-center">
            <div className="text-base font-medium opacity-90 mb-1">ยอดเงินสุทธิ</div>
            <div className="text-4xl font-extrabold tracking-tight">{formatCurrency(netTotal)}</div>
            <div className="mt-2 text-[13px] opacity-80 font-medium">บาท (THB)</div>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="w-full lg:w-2/3 flex justify-center">
        <div className="bg-white p-8 md:p-12 shadow-xl rounded-sm w-full max-w-[210mm] min-h-[297mm] print-container text-gray-900 text-sm">
          
          {/* Header */}
          <div className="text-center mb-8 relative">
            {/* Logo placeholder */}
            <div className="absolute left-0 top-0 w-16 h-16 bg-gradient-to-br from-orange-400 to-red-600 flex items-center justify-center text-white font-bold text-xs rounded-sm">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <div className="w-4 h-4 bg-white rounded-sm"></div>
              </div>
            </div>
            
            <h1 className="text-lg font-bold">บริษัท ยงคอนกรีต จำกัด (มหาชน) สาขา 4</h1>
            <p>700/613 หมู่ที่ 4 ตำบลบ้านเก่า อำเภอพานทอง จังหวัดชลบุรี</p>
            <p>โทร. 038-210356-63 โทรสาร. 038-210364</p>
            <p>WWW.YONGCONCRETE.CO.TH E-MAIL : contact@yongconcrete.co.th</p>
            
            <h2 className="text-xl font-bold mt-6 mb-4">ใบรับงานผู้รับเหมา</h2>
          </div>

          {/* Info */}
          <div className="flex justify-between mb-4">
            <div>
              <span className="font-semibold">หน่วยงานโรง</span> {factory}
            </div>
            <div className="text-right">
              <div><span className="font-semibold">ผู้รับเหมา</span> {contractorName}</div>
              <div><span className="font-semibold">รอบการผลิต</span> {period}</div>
            </div>
          </div>

          {/* Table */}
          <table className="w-full border-collapse border border-green-600 mb-6">
            <thead>
              <tr className="bg-green-100">
                <th className="border border-green-600 py-2 px-2 text-center w-12">ลำดับ</th>
                <th className="border border-green-600 py-2 px-2 text-center">รายการ</th>
                <th className="border border-green-600 py-2 px-2 text-center w-20">จำนวน</th>
                <th className="border border-green-600 py-2 px-2 text-center w-16">หน่วย</th>
                <th className="border border-green-600 py-2 px-2 text-center w-24">ราคา/หน่วย</th>
                <th className="border border-green-600 py-2 px-2 text-center w-28">เป็นเงิน</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td className="border border-green-600 py-1 px-2 text-center">{index + 1}</td>
                  <td className="border border-green-600 py-1 px-2">{item.description}</td>
                  <td className="border border-green-600 py-1 px-2 text-right">{formatCurrency(item.quantity)}</td>
                  <td className="border border-green-600 py-1 px-2 text-center">{item.unit}</td>
                  <td className="border border-green-600 py-1 px-2 text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="border border-green-600 py-1 px-2 text-right">{formatCurrency(item.quantity * item.unitPrice)}</td>
                </tr>
              ))}
              {Array.from({ length: Math.max(0, 5 - items.length) }).map((_, i) => (
                <tr key={`empty-${i}`}>
                  <td className="border border-green-600 py-4 px-2"></td>
                  <td className="border border-green-600 py-4 px-2"></td>
                  <td className="border border-green-600 py-4 px-2"></td>
                  <td className="border border-green-600 py-4 px-2"></td>
                  <td className="border border-green-600 py-4 px-2"></td>
                  <td className="border border-green-600 py-4 px-2"></td>
                </tr>
              ))}
              <tr>
                <td className="border border-green-600 py-1 px-2"></td>
                <td className="border border-green-600 py-1 px-2 font-semibold">** รายละเอียดตามเอกสารแนบ**</td>
                <td className="border border-green-600 py-1 px-2"></td>
                <td className="border border-green-600 py-1 px-2"></td>
                <td className="border border-green-600 py-1 px-2"></td>
                <td className="border border-green-600 py-1 px-2"></td>
              </tr>
              <tr>
                <td colSpan={5} className="border border-green-600 py-1 px-2 font-semibold">รวม</td>
                <td className="border border-green-600 py-1 px-2 text-right font-semibold">{formatCurrency(subtotal)}</td>
              </tr>
              <tr>
                <td colSpan={5} className="border border-green-600 py-1 px-2">VAT 7%</td>
                <td className="border border-green-600 py-1 px-2 text-right">{formatCurrency(vatAmount)}</td>
              </tr>
              <tr>
                <td colSpan={5} className="border border-green-600 py-1 px-2 font-semibold">รวมงวดงาน (รวม VAT 7%)</td>
                <td className="border border-green-600 py-1 px-2 text-right font-semibold">{formatCurrency(totalWithVat)}</td>
              </tr>
              <tr>
                <td colSpan={5} className="border border-green-600 py-1 px-2">หัก ภาษี ณ ที่จ่าย {whtPercent}%</td>
                <td className="border border-green-600 py-1 px-2 text-right text-red-600">({formatCurrency(whtAmount)})</td>
              </tr>
              <tr>
                <td colSpan={5} className="border border-green-600 py-1 px-2">หัก เงินประกันผลงาน {retentionPercent}%</td>
                <td className="border border-green-600 py-1 px-2 text-right text-red-600">({formatCurrency(retentionAmount)})</td>
              </tr>
              <tr>
                <td colSpan={5} className="border border-green-600 py-1 px-2">หัก ใบวางบิลเลขที่ {billingNo}</td>
                <td className="border border-green-600 py-1 px-2 text-right text-red-600">{billingDeduction > 0 ? `(${formatCurrency(billingDeduction)})` : '-'}</td>
              </tr>
              <tr className="bg-green-50">
                <td colSpan={6} className="border border-green-600 py-2 px-2 text-center font-bold text-base">
                  รวมเป็นเงินทั้งสิ้น =({getThaiBahtText(netTotal)})
                </td>
              </tr>
            </tbody>
          </table>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-x-12 gap-y-12 mt-16 px-8">
            <div className="text-center">
              <div className="border-b border-dotted border-gray-500 w-full mb-2"></div>
              <p>ผู้รับเหมา</p>
              <p className="mt-1">( {contractorName} )</p>
              <p className="mt-2">วันที่........../........../..........</p>
            </div>
            <div className="text-center">
              <div className="border-b border-dotted border-gray-500 w-full mb-2"></div>
              <p>ผู้ตรวจสอบคุณภาพ</p>
              <p className="mt-1">( ........................................ )</p>
              <p className="mt-2">วันที่........../........../..........</p>
            </div>
            <div className="text-center">
              <div className="border-b border-dotted border-gray-500 w-full mb-2"></div>
              <p>ผู้จัดการ</p>
              <p className="mt-1">( ........................................ )</p>
              <p className="mt-2">วันที่........../........../..........</p>
            </div>
            <div className="text-center">
              <div className="border-b border-dotted border-gray-500 w-full mb-2"></div>
              <p>ผู้อนุมัติ</p>
              <p className="mt-1">( ........................................ )</p>
              <p className="mt-2">วันที่........../........../..........</p>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
