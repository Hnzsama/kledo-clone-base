import { Head, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import CashierLayout from '@/layouts/cashier-layout';
import { CashierCartPanel } from './components/cashier-cart-panel';
import {
    BankTransferDialog,
    CloseShiftDialog,
    CustomProductDialog,
    EditCartItemDialog,
    ManualCashKeypadDialog,
    OpenShiftDialog,
    ParkedOrdersDialog,
    ReceiptConfirmationBanner,
    RincianPajakDialog,
} from './components/cashier-dialogs';
import { CashierPaymentPanel } from './components/cashier-payment-panel';
import { CashierProductBrowser } from './components/cashier-product-browser';
import type {
    CartItem,
    CashierPageProps,
    CustomProductForm,
    ParkedOrder,
    ProductItem,
    ReceiptInfo,
} from './types';

export default function PosCashierPage({
    outlets,
    activeShift,
    products,
    categories,
    contacts,
    bankAccounts,
    parkedOrders,
    nextOrderNumber,
    setting,
}: CashierPageProps) {
    const defaultOutlet = outlets.find((o) => o.is_default) ?? outlets[0];
    const [outletId, setOutletId] = useState<string>(
        activeShift
            ? String(activeShift.pos_outlet_id)
            : defaultOutlet
              ? String(defaultOutlet.id)
              : '',
    );

    const [showOpenShift, setShowOpenShift] = useState<boolean>(!activeShift);
    const [openingCash, setOpeningCash] = useState<number>(0);
    const [showCloseShift, setShowCloseShift] = useState<boolean>(false);
    const [closingCash, setClosingCash] = useState<number>(0);
    const [shiftNotes, setShiftNotes] = useState<string>('');

    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');

    const [orderType, setOrderType] = useState<string>('free_table');
    const [contactId, setContactId] = useState<string>(
        setting.default_customer_id ||
            (contacts[0] ? String(contacts[0].id) : ''),
    );
    const [cart, setCart] = useState<CartItem[]>([]);
    const [existingOrderId, setExistingOrderId] = useState<number | null>(null);

    const [showCustomModal, setShowCustomModal] = useState(false);
    const [customForm, setCustomForm] = useState<CustomProductForm>({
        name: '',
        price: 0,
        qty: 1,
        description: '',
    });
    const [editingItem, setEditingItem] = useState<CartItem | null>(null);

    const [showParkedModal, setShowParkedModal] = useState(false);
    const [showRincianModal, setShowRincianModal] = useState(false);
    const [taxInclusive, setTaxInclusive] = useState(false);
    const [taxRate, setTaxRate] = useState(11);
    const [shippingFee, setShippingFee] = useState(0);
    const [discountAmount, setDiscountAmount] = useState(0);
    const [voucherCode, setVoucherCode] = useState('');
    const [notes, setNotes] = useState('');
    const [dueDate, setDueDate] = useState('');

    const [paymentType, setPaymentType] = useState<'paid' | 'credit'>('paid');
    const [paymentTab, setPaymentTab] = useState<'cash' | 'non_cash'>('cash');
    const [paymentMethod, setPaymentMethod] = useState<string>('cash');
    const [paidAmount, setPaidAmount] = useState<number>(0);
    const [showManualCash, setShowManualCash] = useState(false);
    const [manualKeypad, setManualKeypad] = useState('0');
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [transferBankId, setTransferBankId] = useState<string>(
        bankAccounts[0] ? String(bankAccounts[0].id) : '',
    );
    const [transferRef, setTransferRef] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [lastReceipt, setLastReceipt] = useState<ReceiptInfo | null>(null);

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return products.filter((p) => {
            if (categoryFilter === 'favorites' && !p.is_favorite) {
                return false;
            }
            if (
                categoryFilter !== 'all' &&
                categoryFilter !== 'favorites' &&
                p.category_name !== categoryFilter
            ) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                p.name.toLowerCase().includes(q) ||
                (p.sku ?? '').toLowerCase().includes(q)
            );
        });
    }, [products, search, categoryFilter]);

    const cartQtyByProductId = useMemo(() => {
        const map: Record<number, number> = {};
        for (const item of cart) {
            if (item.product_id !== null) {
                map[item.product_id] = (map[item.product_id] ?? 0) + item.qty;
            }
        }
        return map;
    }, [cart]);

    const addToCart = (product: ProductItem) => {
        const useOjol = orderType === 'ojol' && setting.ojol_markup_percent > 0;
        const price = useOjol
            ? Math.round(
                  product.sales_price * (1 + setting.ojol_markup_percent / 100),
              )
            : product.sales_price;

        setCart((prev) => {
            const key = `p-${product.id}`;
            const existing = prev.find((i) => i.key === key);
            if (existing) {
                return prev.map((i) =>
                    i.key === key ? { ...i, qty: i.qty + 1 } : i,
                );
            }
            return [
                ...prev,
                {
                    key,
                    product_id: product.id,
                    name: product.name,
                    qty: 1,
                    unit_price: price,
                },
            ];
        });
    };

    const addCustomProduct = () => {
        if (!customForm.name.trim()) {
            return;
        }
        setCart((prev) => [
            ...prev,
            {
                key: `custom-${Date.now()}`,
                product_id: null,
                custom_name: customForm.name.trim(),
                name: customForm.name.trim(),
                description: customForm.description.trim() || undefined,
                qty: Math.max(1, customForm.qty),
                unit_price: Math.max(0, customForm.price),
            },
        ]);
        setCustomForm({ name: '', price: 0, qty: 1, description: '' });
        setShowCustomModal(false);
    };

    const updateCartItemQty = (key: string, delta: number) => {
        setCart((prev) =>
            prev.flatMap((item) => {
                if (item.key !== key) {
                    return [item];
                }
                const nextQty = item.qty + delta;
                return nextQty <= 0 ? [] : [{ ...item, qty: nextQty }];
            }),
        );
    };

    const subtotal = useMemo(
        () => cart.reduce((sum, i) => sum + i.qty * i.unit_price, 0),
        [cart],
    );
    const serviceCharge = useMemo(
        () =>
            setting.service_charge_percent > 0
                ? Math.round((subtotal * setting.service_charge_percent) / 100)
                : 0,
        [subtotal, setting.service_charge_percent],
    );
    const taxableBase = Math.max(0, subtotal - discountAmount);
    const taxAmount = useMemo(() => {
        if (cart.length === 0 || taxRate <= 0) {
            return 0;
        }
        return taxInclusive
            ? Math.round((taxableBase * taxRate) / (100 + taxRate))
            : Math.round((taxableBase * taxRate) / 100);
    }, [cart.length, taxableBase, taxRate, taxInclusive]);

    const grandTotal = useMemo(
        () =>
            Math.max(
                0,
                taxableBase +
                    (taxInclusive ? 0 : taxAmount) +
                    shippingFee +
                    serviceCharge,
            ),
        [taxableBase, taxInclusive, taxAmount, shippingFee, serviceCharge],
    );

    const effectivePaid =
        paymentType === 'credit'
            ? paidAmount
            : paymentMethod === 'cash'
              ? paidAmount
              : grandTotal;
    const changeAmount =
        paymentType === 'paid' ? Math.max(0, effectivePaid - grandTotal) : 0;
    const remainingAmount = Math.max(0, grandTotal - effectivePaid);

    const canSubmitPrimary =
        !submitting &&
        cart.length > 0 &&
        !(
            paymentType === 'paid' &&
            paymentMethod === 'cash' &&
            paidAmount < grandTotal
        );

    const submitOrder = (action: 'pay' | 'credit' | 'park') => {
        if (!outletId || cart.length === 0) {
            return;
        }
        const paidToSend =
            action === 'park'
                ? 0
                : action === 'credit'
                  ? paidAmount
                  : effectivePaid;

        const snapshotItems = [...cart];
        const snapshotNumber = nextOrderNumber;

        setSubmitting(true);
        router.post(
            '/cashier/checkout',
            {
                pos_outlet_id: Number(outletId),
                pos_shift_id: activeShift?.id ?? null,
                contact_id: contactId ? Number(contactId) : null,
                existing_order_id: existingOrderId,
                action,
                order_type: orderType,
                payment_method: paymentMethod,
                paid_amount: paidToSend,
                discount_amount: discountAmount,
                tax_amount: taxAmount,
                shipping_fee: shippingFee,
                service_charge: serviceCharge,
                tax_inclusive: taxInclusive,
                voucher_code: voucherCode || null,
                due_date: dueDate || null,
                notes: notes || null,
                payment_details: [
                    {
                        method: paymentMethod,
                        amount: paidToSend,
                        account_id: transferBankId || null,
                        reference: transferRef || null,
                    },
                ],
                items: cart.map((c) => ({
                    product_id: c.product_id,
                    custom_name: c.custom_name ?? null,
                    description: c.description ?? null,
                    qty: c.qty,
                    unit_price: c.unit_price,
                })),
            },
            {
                onSuccess: () => {
                    if (action !== 'park') {
                        setLastReceipt({
                            number: snapshotNumber,
                            items: snapshotItems,
                            total: grandTotal,
                            paid: paidToSend,
                            change: changeAmount,
                        });
                    }
                    setCart([]);
                    setExistingOrderId(null);
                    setPaidAmount(0);
                    setDiscountAmount(0);
                    setShippingFee(0);
                    setVoucherCode('');
                    setNotes('');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const loadParkedOrder = (order: ParkedOrder) => {
        setExistingOrderId(order.id);
        setOrderType(order.order_type || 'free_table');
        if (order.contact_id) {
            setContactId(String(order.contact_id));
        }
        setNotes(order.notes ?? '');
        setCart(
            order.items.map((item, idx) => ({
                key: `loaded-${order.id}-${idx}`,
                product_id: item.product_id,
                name: item.name,
                description: item.description ?? undefined,
                qty: item.qty,
                unit_price: item.unit_price,
            })),
        );
        setShowParkedModal(false);
    };

    const handlePaymentTabChange = (tab: 'cash' | 'non_cash') => {
        setPaymentTab(tab);
        if (tab === 'cash') {
            setPaymentMethod('cash');
        } else if (paymentMethod === 'cash') {
            setPaymentMethod('qris');
            setPaidAmount(grandTotal);
        }
    };

    return (
        <CashierLayout
            activePath="cashier"
            activeShift={activeShift}
            outletCode={defaultOutlet?.code ?? 'DO'}
            onCloseShiftClick={() => setShowCloseShift(true)}
        >
            <Head title="Kasir Web POS" />

            <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)_minmax(290px,330px)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_350px]">
                <CashierProductBrowser
                    search={search}
                    onSearchChange={setSearch}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    categoryFilter={categoryFilter}
                    onCategoryFilterChange={setCategoryFilter}
                    categories={categories}
                    filteredProducts={filteredProducts}
                    cartQtyByProductId={cartQtyByProductId}
                    onAddToCart={addToCart}
                />

                <CashierCartPanel
                    orderType={orderType}
                    onOrderTypeChange={setOrderType}
                    contactId={contactId}
                    onContactIdChange={setContactId}
                    contacts={contacts}
                    cart={cart}
                    onOpenCustomModal={() => setShowCustomModal(true)}
                    onClearCart={() => {
                        setCart([]);
                        setExistingOrderId(null);
                    }}
                    onUpdateItemQty={updateCartItemQty}
                    onEditItem={setEditingItem}
                    onRemoveItem={(key) =>
                        setCart((prev) => prev.filter((i) => i.key !== key))
                    }
                />

                <CashierPaymentPanel
                    nextOrderNumber={nextOrderNumber}
                    existingOrderId={existingOrderId}
                    parkedOrdersCount={parkedOrders.length}
                    onOpenParkedModal={() => setShowParkedModal(true)}
                    onOpenRincianModal={() => setShowRincianModal(true)}
                    voucherCode={voucherCode}
                    onVoucherCodeChange={setVoucherCode}
                    onApplyVoucher={() => {
                        if (voucherCode.trim()) {
                            setDiscountAmount((d) => (d > 0 ? d : 10000));
                        }
                    }}
                    subtotal={subtotal}
                    discountAmount={discountAmount}
                    serviceCharge={serviceCharge}
                    taxRate={taxRate}
                    taxAmount={taxAmount}
                    shippingFee={shippingFee}
                    grandTotal={grandTotal}
                    hasCartItems={cart.length > 0}
                    paymentType={paymentType}
                    onPaymentTypeChange={setPaymentType}
                    dueDate={dueDate}
                    onDueDateChange={setDueDate}
                    paymentTab={paymentTab}
                    onPaymentTabChange={handlePaymentTabChange}
                    paymentMethod={paymentMethod}
                    onSelectCashAmount={(amount) => {
                        setPaymentMethod('cash');
                        setPaidAmount(amount);
                    }}
                    onOpenManualCash={() => {
                        setPaymentMethod('cash');
                        setManualKeypad(String(paidAmount || 0));
                        setShowManualCash(true);
                    }}
                    onSelectNonCashMethod={(method) => {
                        setPaymentMethod(method);
                        setPaidAmount(grandTotal);
                        if (method === 'transfer') {
                            setShowTransferModal(true);
                        }
                    }}
                    notes={notes}
                    onNotesChange={setNotes}
                    effectivePaid={effectivePaid}
                    changeAmount={changeAmount}
                    remainingAmount={remainingAmount}
                    canSubmitPrimary={canSubmitPrimary}
                    submitting={submitting}
                    onSubmitPrimary={() =>
                        submitOrder(paymentType === 'credit' ? 'credit' : 'pay')
                    }
                    onSubmitPark={() => submitOrder('park')}
                    lastReceipt={lastReceipt}
                    onPrintReceipt={() => window.print()}
                />
            </div>

            <OpenShiftDialog
                open={showOpenShift}
                onOpenChange={setShowOpenShift}
                outletId={outletId}
                onOutletIdChange={setOutletId}
                outlets={outlets}
                openingCash={openingCash}
                onOpeningCashChange={setOpeningCash}
                onConfirm={() =>
                    router.post(
                        '/cashier/shifts/open',
                        {
                            pos_outlet_id: Number(outletId),
                            opening_cash: openingCash,
                        },
                        { onSuccess: () => setShowOpenShift(false) },
                    )
                }
            />

            {activeShift ? (
                <CloseShiftDialog
                    activeShift={activeShift}
                    open={showCloseShift}
                    onOpenChange={setShowCloseShift}
                    closingCash={closingCash}
                    onClosingCashChange={setClosingCash}
                    shiftNotes={shiftNotes}
                    onShiftNotesChange={setShiftNotes}
                    onConfirm={() =>
                        router.post(
                            `/cashier/shifts/${activeShift.id}/close`,
                            {
                                closing_cash: closingCash,
                                notes: shiftNotes,
                            },
                            { onSuccess: () => setShowCloseShift(false) },
                        )
                    }
                />
            ) : null}

            <CustomProductDialog
                open={showCustomModal}
                onOpenChange={setShowCustomModal}
                form={customForm}
                onChange={setCustomForm}
                onSave={addCustomProduct}
            />

            <EditCartItemDialog
                item={editingItem}
                onChange={setEditingItem}
                onClose={() => setEditingItem(null)}
                onSave={() => {
                    if (!editingItem) {
                        return;
                    }
                    setCart((prev) =>
                        prev.map((i) =>
                            i.key === editingItem.key ? editingItem : i,
                        ),
                    );
                    setEditingItem(null);
                }}
            />

            <RincianPajakDialog
                open={showRincianModal}
                onOpenChange={setShowRincianModal}
                taxInclusive={taxInclusive}
                onTaxInclusiveChange={setTaxInclusive}
                taxRate={taxRate}
                onTaxRateChange={setTaxRate}
                shippingFee={shippingFee}
                onShippingFeeChange={setShippingFee}
                discountAmount={discountAmount}
                onDiscountAmountChange={setDiscountAmount}
                notes={notes}
                onNotesChange={setNotes}
            />

            <ManualCashKeypadDialog
                open={showManualCash}
                onOpenChange={setShowManualCash}
                manualKeypad={manualKeypad}
                onKeypadChange={setManualKeypad}
                onSave={() => {
                    setPaidAmount(Number(manualKeypad || 0));
                    setShowManualCash(false);
                }}
            />

            <BankTransferDialog
                open={showTransferModal}
                onOpenChange={setShowTransferModal}
                bankAccounts={bankAccounts}
                transferBankId={transferBankId}
                onTransferBankIdChange={setTransferBankId}
                transferRef={transferRef}
                onTransferRefChange={setTransferRef}
            />

            <ParkedOrdersDialog
                open={showParkedModal}
                onOpenChange={setShowParkedModal}
                parkedOrders={parkedOrders}
                onLoadOrder={loadParkedOrder}
            />

            {lastReceipt ? (
                <ReceiptConfirmationBanner
                    receipt={lastReceipt}
                    onPrint={() => window.print()}
                    onDismiss={() => setLastReceipt(null)}
                />
            ) : null}
        </CashierLayout>
    );
}
