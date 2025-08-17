import { Invoice, Payment } from "../models/Invoice.js";

export const createInvoice = async (req, res, next) => {
  try {
    const { encounter, items } = req.body;
    const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
    const inv = await Invoice.create({
      encounter,
      items: items.map((i) => ({ ...i, amount: i.qty * i.unitPrice })),
      total,
    });
    res.status(201).json(inv);
  } catch (e) {
    next(e);
  }
};

export const getInvoice = async (req, res, next) => {
  try {
    res.json(await Invoice.findById(req.params.id));
  } catch (e) {
    next(e);
  }
};

export const listInvoices = async (req, res, next) => {
  try {
    const { encounter } = req.query;
    const items = await Invoice.find(encounter ? { encounter } : {});
    res.json(items);
  } catch (e) {
    next(e);
  }
};

export const pay = async (req, res, next) => {
  try {
    const { amount, method, txnId } = req.body;
    const inv = await Invoice.findById(req.params.id);
    if (!inv) return res.status(404).end();
    const payment = await Payment.create({
      invoice: inv._id,
      amount,
      method,
      txnId,
    });
    const paidSoFar =
      (
        await Payment.aggregate([
          { $match: { invoice: inv._id } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ])
      )[0]?.total || 0;
    inv.status = paidSoFar >= inv.total ? "paid" : "partially-paid";
    await inv.save();
    res.json({ invoice: inv, payment });
  } catch (e) {
    next(e);
  }
};
