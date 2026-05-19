const Patient = require('../models/Patient');
const Medicine = require('../models/Medicine');
const Staff = require('../models/Staff');
const Bill = require('../models/Bill');
const Lab = require('../models/Lab');
const Bed = require('../models/Bed');
const StockReturn = require('../models/StockReturn');

const aiChat = async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMsg = message.toLowerCase();

    const [
      patientStats, medicineStats, staffStats,
      billStats, labStats, bedStats,
      lowStockMeds, expiredMeds, pendingReturns,
      urgentLabs, unpaidBills
    ] = await Promise.all([
      Patient.aggregate([{ $group: { _id: '$admissionStatus', count: { $sum: 1 } } }]),
      Medicine.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Staff.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Bill.aggregate([{ $group: { _id: '$paymentStatus', count: { $sum: 1 } } }]),
      Lab.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Bed.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Medicine.find({ status: 'low_stock' }).select('name quantity minStockLevel supplier').limit(10),
      Medicine.find({ status: 'expired' }).select('name expiryDate supplier batchNumber').limit(10),
      StockReturn.find({ status: 'pending' }).populate('medicine', 'name').limit(10),
      Lab.find({ priority: 'urgent', status: { $ne: 'completed' } }).select('testName patientName requestedBy').limit(10),
      Bill.find({ paymentStatus: 'unpaid' }).select('billNumber patientName totalAmount').limit(10)
    ]);

    const formatStats = (arr) => arr.reduce((acc, cur) => { acc[cur._id] = cur.count; return acc; }, {});

    const patStats = formatStats(patientStats);
    const medStats = formatStats(medicineStats);
    const stfStats = formatStats(staffStats);
    const billSts = formatStats(billStats);
    const labSts = formatStats(labStats);
    const bedSts = formatStats(bedStats);

    let response = '';

    if (lowerMsg.includes('expire') || lowerMsg.includes('expiry')) {
      if (expiredMeds.length === 0) {
        response = `✅ Great news! No expired medicines in the inventory right now.`;
      } else {
        response = `🚫 **${expiredMeds.length} expired medicines found:**\n\n`;
        expiredMeds.forEach(m => {
          response += `• **${m.name}** — Batch: ${m.batchNumber}, Expired: ${new Date(m.expiryDate).toLocaleDateString('en-IN')}, Supplier: ${m.supplier}\n`;
        });
        response += `\n⚠️ Please initiate stock return requests for these items immediately.`;
      }
    } else if (lowerMsg.includes('low stock') || lowerMsg.includes('reorder') || lowerMsg.includes('stock')) {
      if (lowStockMeds.length === 0) {
        response = `✅ All medicines are well stocked. No low stock alerts at this time.`;
      } else {
        response = `⚠️ **${lowStockMeds.length} medicines with low stock:**\n\n`;
        lowStockMeds.forEach(m => {
          response += `• **${m.name}** — Current: ${m.quantity}, Minimum: ${m.minStockLevel}, Supplier: ${m.supplier}\n`;
        });
        response += `\n📦 Recommend placing reorder requests with the respective suppliers.`;
      }
    } else if (lowerMsg.includes('patient')) {
      const total = Object.values(patStats).reduce((a, b) => a + b, 0);
      response = `👥 **Patient Summary:**\n\n`;
      response += `• Total Patients: **${total}**\n`;
      response += `• Outpatients: **${patStats.outpatient || 0}**\n`;
      response += `• Inpatients: **${patStats.inpatient || 0}**\n`;
      response += `• Emergency: **${patStats.emergency || 0}**\n`;
      response += `• Discharged: **${patStats.discharged || 0}**\n`;
      if (patStats.emergency > 0) {
        response += `\n🚨 **${patStats.emergency} emergency patients** require immediate attention.`;
      }
    } else if (lowerMsg.includes('staff') || lowerMsg.includes('doctor') || lowerMsg.includes('nurse')) {
      const total = Object.values(stfStats).reduce((a, b) => a + b, 0);
      response = `👨‍⚕️ **Staff Summary:**\n\n`;
      response += `• Total Staff: **${total}**\n`;
      Object.entries(stfStats).forEach(([role, count]) => {
        response += `• ${role.charAt(0).toUpperCase() + role.slice(1)}: **${count}**\n`;
      });
    } else if (lowerMsg.includes('return') || lowerMsg.includes('pending return')) {
      if (pendingReturns.length === 0) {
        response = `✅ No pending stock return requests at this time.`;
      } else {
        response = `🔁 **${pendingReturns.length} pending stock returns:**\n\n`;
        pendingReturns.forEach(r => {
          response += `• **${r.medicineName}** — Qty: ${r.quantity}, Reason: ${r.reason}, Supplier: ${r.supplier}\n`;
        });
        response += `\n📋 Please review and approve/reject these return requests.`;
      }
    } else if (lowerMsg.includes('bill') || lowerMsg.includes('payment') || lowerMsg.includes('revenue')) {
      const totalRevenue = await Bill.aggregate([{ $group: { _id: null, total: { $sum: '$paidAmount' } } }]);
      const totalPending = await Bill.aggregate([{ $group: { _id: null, total: { $sum: '$balanceAmount' } } }]);
      response = `💰 **Billing Summary:**\n\n`;
      response += `• Total Revenue Collected: **₹${(totalRevenue[0]?.total || 0).toLocaleString()}**\n`;
      response += `• Total Pending Amount: **₹${(totalPending[0]?.total || 0).toLocaleString()}**\n`;
      response += `• Paid Bills: **${billSts.paid || 0}**\n`;
      response += `• Unpaid Bills: **${billSts.unpaid || 0}**\n`;
      response += `• Partial Bills: **${billSts.partial || 0}**\n`;
      if (unpaidBills.length > 0) {
        response += `\n⚠️ **Top unpaid bills:**\n`;
        unpaidBills.slice(0, 5).forEach(b => {
          response += `• ${b.billNumber} — ${b.patientName}: ₹${b.totalAmount?.toLocaleString()}\n`;
        });
      }
    } else if (lowerMsg.includes('lab') || lowerMsg.includes('test')) {
      response = `🧪 **Lab Summary:**\n\n`;
      response += `• Pending Tests: **${labSts.pending || 0}**\n`;
      response += `• Processing: **${labSts.processing || 0}**\n`;
      response += `• Completed: **${labSts.completed || 0}**\n`;
      if (urgentLabs.length > 0) {
        response += `\n🚨 **${urgentLabs.length} urgent tests pending:**\n`;
        urgentLabs.forEach(l => {
          response += `• **${l.testName}** — Patient: ${l.patientName}, Requested by: ${l.requestedBy}\n`;
        });
      }
    } else if (lowerMsg.includes('bed') || lowerMsg.includes('room') || lowerMsg.includes('icu')) {
      const total = Object.values(bedSts).reduce((a, b) => a + b, 0);
      const occupancyRate = total > 0 ? Math.round((bedSts.occupied || 0) / total * 100) : 0;
      response = `🛏️ **Bed Status:**\n\n`;
      response += `• Total Beds: **${total}**\n`;
      response += `• Available: **${bedSts.available || 0}**\n`;
      response += `• Occupied: **${bedSts.occupied || 0}**\n`;
      response += `• Under Maintenance: **${bedSts.maintenance || 0}**\n`;
      response += `• Occupancy Rate: **${occupancyRate}%**\n`;
      if (occupancyRate > 80) {
        response += `\n⚠️ High occupancy rate. Consider arranging additional capacity.`;
      } else {
        response += `\n✅ Bed availability is at a comfortable level.`;
      }
    } else if (lowerMsg.includes('inventory') || lowerMsg.includes('medicine')) {
      const total = Object.values(medStats).reduce((a, b) => a + b, 0);
      const totalValue = await Medicine.aggregate([
        { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$purchasePrice'] } } } }
      ]);
      response = `📦 **Inventory Summary:**\n\n`;
      response += `• Total Medicines: **${total}**\n`;
      response += `• Active: **${medStats.active || 0}**\n`;
      response += `• Low Stock: **${medStats.low_stock || 0}**\n`;
      response += `• Expired: **${medStats.expired || 0}**\n`;
      response += `• Out of Stock: **${medStats.out_of_stock || 0}**\n`;
      response += `• Total Inventory Value: **₹${(totalValue[0]?.total || 0).toLocaleString()}**\n`;
    } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
      response = `👋 Hello! I'm **MediOps AI Assistant**.\n\nI can help you with:\n\n• 💊 **Stock & Inventory** — low stock, expired medicines\n• 👥 **Patients** — admission status, emergency cases\n• 👨‍⚕️ **Staff** — roles, availability\n• 💰 **Billing** — revenue, pending payments\n• 🧪 **Lab** — test status, urgent cases\n• 🛏️ **Beds** — availability, occupancy\n• 🔁 **Stock Returns** — pending approvals\n\nJust ask me anything about your hospital!`;
    } else if (lowerMsg.includes('summary') || lowerMsg.includes('overview') || lowerMsg.includes('report')) {
      const totalPatients = Object.values(patStats).reduce((a, b) => a + b, 0);
      const totalStaff = Object.values(stfStats).reduce((a, b) => a + b, 0);
      const totalMeds = Object.values(medStats).reduce((a, b) => a + b, 0);
      const totalBeds = Object.values(bedSts).reduce((a, b) => a + b, 0);
      const totalRevenue = await Bill.aggregate([{ $group: { _id: null, total: { $sum: '$paidAmount' } } }]);
      response = `📊 **MediOps Hospital Summary:**\n\n`;
      response += `👥 Patients: **${totalPatients}** (${patStats.emergency || 0} emergency)\n`;
      response += `👨‍⚕️ Staff: **${totalStaff}** (${stfStats.doctor || 0} doctors, ${stfStats.nurse || 0} nurses)\n`;
      response += `💊 Medicines: **${totalMeds}** (${medStats.low_stock || 0} low, ${medStats.expired || 0} expired)\n`;
      response += `🛏️ Beds: **${totalBeds}** (${bedSts.available || 0} available)\n`;
      response += `💰 Revenue: **₹${(totalRevenue[0]?.total || 0).toLocaleString()}**\n`;
      response += `🔁 Pending Returns: **${pendingReturns.length}**\n`;
      response += `🚨 Urgent Labs: **${urgentLabs.length}**\n`;
    } else {
      response = `🤔 I'm not sure about that. Here are things I can help you with:\n\n• "Show expired medicines"\n• "What is the stock status?"\n• "Patient summary"\n• "Staff overview"\n• "Billing report"\n• "Lab test status"\n• "Bed availability"\n• "Pending stock returns"\n• "Give me a full summary"`;
    }

    res.json({ response });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { aiChat };