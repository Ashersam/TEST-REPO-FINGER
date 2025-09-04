'use client';
import {
  Modal,
  ModalContent,
  ModalBody,
  ModalFooter,
} from '@heroui/react';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import Dinero from 'dinero.js';
import currencyCodes from 'currency-codes';
import {
  Armchair,
  LoaderCircle,
  Store
} from 'lucide-react';
import getSymbolFromCurrency from 'currency-symbol-map';
import {
  getTransactionByIdQueriesSWR,
  getTransactionByIdQueriesSWR_getInvoiceNo
} from '@/supabase/queries/transactionsQueriesSWR';
import { useQRCode } from 'next-qrcode';
import { MdDiscount } from 'react-icons/md';
import { TbToolsKitchen3 } from 'react-icons/tb';
import { FaPlus, FaRegNoteSticky } from 'react-icons/fa6';
import { useEffect } from 'react';

export function TransactionDetailPopup({
  itemId,
  isOpen,
  onOpenChange
}: {
  itemId: any;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);

  const {
    transactionByIdData,
    refreshTransactionById,
    loading: transactionByIdLoading,
    error: transactionByIdError
  } = getTransactionByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    transactionByIdData_getInvoiceNo,
    refreshTransactionById_getInvoiceNo,
    loading: transactionByIdLoading_getInvoiceNo,
    error: transactionByIdError_getInvoiceNo
  } = getTransactionByIdQueriesSWR_getInvoiceNo(
    companySchemaData?.company_schema,
    transactionByIdData?.paidSplitTransIds
  );

  useEffect(() => {
    if (transactionByIdData_getInvoiceNo) {
      console.log('Invoice Data:', transactionByIdData_getInvoiceNo);
    }
  }, [transactionByIdData_getInvoiceNo]);

  const { Canvas } = useQRCode();
  const urlDomain = 'http://localhost:3001';

  const transCurrency = transactionByIdData?.currency || 'SGD';
  const currencyInfo = currencyCodes.code(transCurrency);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={'center'}
      scrollBehavior={'inside'}
      size={'2xl'}
      classNames={{ closeButton: 'bg-gray-200', body: 'p-0', footer: 'p-0' }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalBody>
              {transactionByIdLoading ? (
                <div className="flex items-center justify-center w-full h-[200px]">
                  <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
                </div>
              ) : (
                <div className="p-4 pt-4">
                  <div className="font-bold text-xl mb-4">
                    Transaction - {transactionByIdData?.invoice_number}
                  </div>
                  {/* <div className="mb-4">{transactionByIdData.description}</div> */}
                  {transactionByIdData?.outlets.name && (
                    <div className="flex gap-2 mb-2">
                      <Store />
                      Outlet:
                      {' ' + transactionByIdData.outlets.name}
                    </div>
                  )}
                  {transactionByIdData?.tables.table_number && (
                    <div className="flex gap-2 mb-4">
                      <Armchair />
                      Table:
                      {' ' + transactionByIdData.tables.table_number}
                    </div>
                  )}
                  {transactionByIdData?.status && (
                    <div className="flex gap-2 mb-4">
                      Status:
                      {' ' + transactionByIdData.status}
                    </div>
                  )}

                  <div className="pb-4">
                    <div className="font-bold text-lg mb-2">
                      Transaction Items
                    </div>
                    {transactionByIdData?.transaction_items?.length > 0 ? (
                      <div className="space-y-2">
                        {transactionByIdData.transaction_items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-2 bg-primary-foreground rounded-lg"
                          >
                            <div className="flex flex-row items-center gap-2">
                              <div className="text-sm font-bold text-zinc-600 bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 px-2 py-1 rounded-lg">
                                x{item.quantity}
                              </div>
                              <div className="flex flex-col">
                                <div className="font-medium">
                                  {item.items.title_name}
                                </div>
                                {item.itemDiscType && (
                                  <div className="text-sm text-zinc-600 dark:text-zinc-300 flex flex-row gap-2">
                                    <MdDiscount />
                                    {item.itemDiscType == 'Percentage'
                                      ? item.itemDiscParam + '%'
                                      : '-' +
                                        getSymbolFromCurrency(
                                          transactionByIdData.currency
                                        ) +
                                        Dinero({
                                          amount:
                                            parseInt(item.itemDiscParam) || 0,
                                          currency: transactionByIdData.currency,
                                          precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                        }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                  </div>
                                )}
                                {item.salesCategoryName && (
                                  <div className="text-sm text-zinc-600 dark:text-zinc-300 flex flex-row gap-2">
                                    <TbToolsKitchen3 />
                                    {item.salesCategoryName}
                                  </div>
                                )}
                                {item.modifiers?.length > 0 && (
                                  <div className="text-sm text-zinc-600 dark:text-zinc-300 flex flex-row gap-2">
                                    <FaPlus />
                                    {item.modifiers
                                      ?.map((modifier: any) => modifier)
                                      .join(', ')}
                                  </div>
                                )}
                                {item.remarks && (
                                  <div className="text-sm text-zinc-600 dark:text-zinc-300 flex flex-row gap-2">
                                    <FaRegNoteSticky />
                                    {item.remarks}
                                  </div>
                                )}
                              </div>
                            </div>

                            <span className="font-medium flex flex-col items-end">
                              {item.itemDiscType ? (
                                <>
                                  <span className="line-through text-gray-500">
                                    {getSymbolFromCurrency(
                                      transactionByIdData.currency
                                    )}
                                    {Dinero({
                                      amount:
                                        parseInt(item.subtotal_amount) || 0,
                                      currency: transactionByIdData.currency,
                                      precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                    }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                  </span>
                                  <span>
                                    {getSymbolFromCurrency(
                                      transactionByIdData.currency
                                    )}
                                    {Dinero({
                                      amount:
                                        parseInt(item.subtotal_amount) -
                                          parseInt(item.itemDiscAmount) || 0,
                                      currency: transactionByIdData.currency,
                                      precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                    }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                  </span>
                                </>
                              ) : (
                                <>
                                  {getSymbolFromCurrency(
                                    transactionByIdData.currency
                                  )}
                                  {Dinero({
                                    amount: parseInt(item.subtotal_amount) || 0,
                                    currency: transactionByIdData.currency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                  }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                </>
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-500">
                        No items found in this transaction.
                      </div>
                    )}
                  </div>

                  {transactionByIdData.status !== 'Unpaid' && <div className="pb-0">
                    <div className="font-bold text-lg mb-2">Bills</div>

                    <div className="flex justify-between items-center mb-2">
                      <div>Subtotal</div>
                      <div>
                        {getSymbolFromCurrency(transactionByIdData.currency)}
                        {Dinero({
                          amount: transactionByIdData?.subtotal_amount || 0,
                          currency: transCurrency,
                          precision: transCurrency === 'IDR' ? 
                          0 : currencyInfo?.digits ?? 2
                        }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                      </div>
                    </div>

                    {transactionByIdData?.billDiscType && (
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          Bill Discount{' '}
                          {transactionByIdData?.billDiscType === 'Percentage'
                            ? transactionByIdData?.billDiscParam + '%'
                            : '-' +
                              getSymbolFromCurrency(
                                transactionByIdData.currency
                              ) +
                              Dinero({
                                amount:
                                  parseInt(
                                    transactionByIdData?.billDiscParam
                                  ) || 0,
                                currency: transactionByIdData.currency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                              }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                        </div>
                        <div>
                          -{' '}
                          {getSymbolFromCurrency(transactionByIdData.currency)}
                          {Dinero({
                            amount: transactionByIdData?.billDiscAmount || 0,
                            currency: transCurrency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                          }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                        </div>
                      </div>
                    )}

                    {/* {transactionByIdData?.discount_details && (
                      <div className="flex flex-col gap-2 mb-2">
                        {Array.isArray(
                          transactionByIdData?.discount_details
                        ) ? (
                          transactionByIdData?.discount_details
                            .map((item) => JSON.parse(item))
                            .map((discount, index) => (
                              <div
                                key={index}
                                className="flex justify-between items-center"
                              >
                                <div>{discount.title}</div>
                                <div>
                                  {getSymbolFromCurrency(
                                    transCurrency
                                  )}
                                  {Dinero({
                                    amount: discount.amount,
                                    currency: transCurrency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                  }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                </div>
                              </div>
                            ))
                        ) : (
                          <div>Error discount</div>
                        )}
                      </div>
                    )} */}

                    {transactionByIdData?.tax_amount_details && (
                      <div className="flex flex-col gap-2 mb-0">
                        {Array.isArray(
                          transactionByIdData?.tax_amount_details
                        ) ? (
                          transactionByIdData?.tax_amount_details
                            .map((item) => JSON.parse(item))
                            .map((tax, index) => (
                              <div
                                key={index}
                                className="flex justify-between items-center"
                              >
                                <div>{tax.titleName}</div>
                                <div>
                                  {getSymbolFromCurrency(
                                    transactionByIdData.currency
                                  )}
                                  {Dinero({
                                    amount: tax.amount || 0,
                                    currency: transactionByIdData.currency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                  }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                </div>
                              </div>
                            ))
                        ) : (
                          <div>Error Tax</div>
                        )}
                      </div>
                    )}

                    <hr className="text-gray-400 my-2 dark:text-neutral-500"></hr>

                    {transactionByIdData?.round_off_amount !== 0 &&
                      transactionByIdData?.round_off_amount && (
                        <div className="flex justify-between items-center mb-2">
                          <div>Rounding</div>
                          <div>
                            {getSymbolFromCurrency(
                              transCurrency
                            )}
                            {Dinero({
                              amount: transactionByIdData?.round_off_amount,
                              currency: transCurrency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                            }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                          </div>
                        </div>
                      )}

                    <div className="flex justify-between items-center mb-4">
                      <div>Grand Total</div>
                      <div>
                        {getSymbolFromCurrency(transCurrency)}
                        {Dinero({
                          amount: transactionByIdData?.grand_total_amount,
                          currency: transCurrency,
                          precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                        }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                      </div>
                    </div>
                  </div>}

                  {transactionByIdData.status === 'Paid' && <div className="pt-2">
                    <div className="font-bold text-lg mb-2">Payments</div>
                    {transactionByIdData?.status === 'Split' && (
                      <div>
                        <div>Paid by split bill</div>
                        {transactionByIdData?.paidSplitTransIds && (
                          <div>
                            Split Bill Invoice:{' '}
                            {Array.isArray(transactionByIdData_getInvoiceNo) &&
                              transactionByIdData_getInvoiceNo
                                .map((id) => id.invoice_number)
                                .join(', ')}
                          </div>
                        )}
                      </div>
                    )}
                    {transactionByIdData?.payment_details &&
                      transactionByIdData.payment_details
                        .map((item) => JSON.parse(item))
                        .map(
                          (payment, index) =>
                            payment.payMethodName &&
                            payment.payAmt && (
                              <div
                                key={index}
                                className="flex justify-between items-center mb-2"
                              >
                                <div>{payment.payMethodName}</div>
                                <div>
                                  {getSymbolFromCurrency(
                                    transactionByIdData.currency
                                  )}
                                  {Dinero({
                                    amount: payment.payAmt || 0,
                                    currency: transactionByIdData.currency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                  }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                </div>
                              </div>
                            )
                        )}
                        
                    {transactionByIdData?.changeAmt !== 0 && transactionByIdData?.changeAmt !== null && (
                      <div className="flex justify-between items-center mb-2">
                        <div>Change</div>
                        <div>
                          {getSymbolFromCurrency(transCurrency)}
                          {Dinero({
                            amount: transactionByIdData?.changeAmt,
                            currency: transCurrency,
precision: transCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                          }).toFormat(transCurrency === 'IDR' ? '0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                        </div>
                      </div>
                    )}
                  </div>}

                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500 pt-4">
                    Created at:{' '}
                    {transactionByIdData?.created_at
                      ? moment
                          .utc(transactionByIdData?.created_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Billed/Closed at:{' '}
                    {transactionByIdData?.completed_at
                      ? moment
                          .utc(transactionByIdData?.completed_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Transaction ID:{' '}
                    {transactionByIdData?.transaction_id
                      ? transactionByIdData?.transaction_id
                      : 'No recorded'}
                  </div>
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              {/* <Button
                type="submit"
                onClick={handleInsert}
                className="font-bold m-4"
              >
                Add Item
              </Button> */}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
