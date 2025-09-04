'use client';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip,
  Select,
  SelectItem
} from '@heroui/react';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import { Boxes, CalendarFold, TicketCheck, TicketPercent } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import {
  getPaymentMethodsQueriesSWR,
  getPaymentOptionByIdQueriesSWR,
  getPaymentOptionsQueriesSWR,
  getPaymentOptionsQueriesSWR_InfiniteScroll
} from '@/supabase/queries/paymentOptionsQueriesSWR';
import { Switch } from '@/components/ui/switch';
import { MultiSelect } from '@/components/ui/multi-select';
import { getTaxQueriesSWR } from '@/supabase/queries/taxQueriesSWR';
import Dinero from 'dinero.js';
import currencyCodes from 'currency-codes';


export function PaymentOptionModifyPopup({
  mode = 'add',
  itemId,
  isOpen,
  onOpenChange
}: {
  mode?: 'add' | 'edit';
  itemId?: any;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);

  const {
    paymentOptionByIdData,
    refreshPaymentOptionById,
    loading: paymentOptionByIdLoading,
    error: paymentOptionByIdError
  } = getPaymentOptionByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    paymentMethodsData,
    refreshPaymentMethods,
    loading: paymentMethodsLoading,
    error: paymentMethodsError
  } = getPaymentMethodsQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    paymentOptionsData: paymentOptionsData_lazyLoad,
    refreshPaymentOptions: refreshPaymentOptionss_lazyLoad,
    loading: paymentOptionsLoading_lazyLoad,
    loadMore: loadMorePaymentOptionss_lazyLoad
  } = getPaymentOptionsQueriesSWR_InfiniteScroll(
    companySchemaData?.company_schema
  );

  const {
    paymentOptionsData: paymentOptionsData,
    refreshPaymentOptions: refreshPaymentOptionss,
    loading: paymentOptionsLoading
  } = getPaymentOptionsQueriesSWR(companySchemaData?.company_schema);

  const {
    taxData,
    refreshTax,
    loading: taxLoading,
    error: taxError
  } = getTaxQueriesSWR(companySchemaData?.company_schema);

  const [title, setTitle] = useState('');
  const [titleRemark, setTitleRemark] = useState('');

  const [isActivePos_state, setIsActivePos_state] = useState<boolean>(false);
  const [isActiveOrdering_state, setIsActiveOrdering_state] =
    useState<boolean>(false);
  const [hasChange_state, setHasChange_state] = useState<boolean>(false);

  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);
  
  const [coverPrice, setCoverPrice] = useState(
    paymentOptionByIdData?.coverPrice
      ? Dinero({ amount: paymentOptionByIdData.coverPrice, 
        currency: defaultCurrency,
        precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2})
        .toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
      : ''
  );

  const [selectedTaxId, setSelectedTaxId] = useState<string[]>([]);
  const [selectedPaymentMethodKey, setSelectedPaymentMethodKey] = useState<
    string[]
  >([]);
  const [selectedPaymentMethodName, setSelectedPaymentMethodName] = useState([]);

  const formatPrice = (amount: string) => {
      const numberValue = Math.max(0, parseFloat(amount));
      const dineroObject = Dinero({
        amount: numberValue || 0,
        currency: defaultCurrency,
        precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
      }).toFormat(defaultCurrency === 'IDR' ? '00' : currencyInfo?.digits === 0 ? '00' : `00.${'0'.repeat(currencyInfo?.digits ?? 2)}`);
      return dineroObject;
    };
  
    const handleCoverPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value.replace(/\D/g, '');
      setCoverPrice(input);
    };

  const handleInsert = async () => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('payment_options')
        .insert([
          {
            name: titleRemark
            ? title.match(/\(.*?\)/)
              ? title.replace(/\(.*?\)/, `(${titleRemark})`)
              : `${title} (${titleRemark})`
            : title,
            paymentMethod_id: selectedPaymentMethodKey[0],
            isActive_pos: isActivePos_state,
            isActive_ordering: isActiveOrdering_state,
            hasChange: hasChange_state,
            coverPrice: Dinero({
              amount: parseInt((coverPrice || '0').replace(/\D/g, '')),
              currency: defaultCurrency,
              precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
            }).getAmount(),
          }
        ]);

      if (error) throw error;
      refreshPaymentOptionss_lazyLoad();
      refreshPaymentOptionById();
      onOpenChange(false);
      setTitle('');
      setIsActivePos_state(false);
      setIsActiveOrdering_state(false);
      setHasChange_state(false);
      setCoverPrice('');
      setSelectedPaymentMethodKey([]);
      setSelectedPaymentMethodName(null);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('payment_options')
        .update([
          {
            name: titleRemark
            ? title.match(/\(.*?\)/)
              ? title.replace(/\(.*?\)/, `(${titleRemark})`)
              : `${title} (${titleRemark})`
            : title,
            paymentMethod_id: selectedPaymentMethodKey[0],
            isActive_pos: isActivePos_state,
            isActive_ordering: isActiveOrdering_state,
            hasChange: hasChange_state,
            // coverPrice: coverPrice,
            coverPrice: Dinero({
                          amount: parseInt((coverPrice || '0').replace(/\D/g, '')),
                          currency: defaultCurrency,
                          precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                        }).getAmount(),
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', itemId);

      if (error) throw error;
      refreshPaymentOptionss_lazyLoad();
      refreshPaymentOptionById();
      onOpenChange(false);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleDelete = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('payment_options')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      refreshPaymentOptionss_lazyLoad();
      onOpenChange(false);
      alert('Data inserted:' + data);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  useEffect(() => {
    if (paymentOptionByIdData && mode === 'edit') {
      setTitle(paymentOptionByIdData.name);
      setIsActivePos_state(paymentOptionByIdData.isActive_pos);
      setIsActiveOrdering_state(paymentOptionByIdData.isActive_ordering);
      setHasChange_state(paymentOptionByIdData.hasChange);
      setCoverPrice(paymentOptionByIdData.coverPrice);
      setSelectedPaymentMethodKey([paymentOptionByIdData.paymentMethod_id]);
      setSelectedPaymentMethodName([paymentOptionByIdData.name]);
    }
  }, [paymentOptionByIdData]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={'center'}
      scrollBehavior={'inside'}
      size={'2xl'}
      classNames={{
        closeButton: 'bg-gray-200',
        body: 'p-0',
        footer: 'p-0',
        wrapper: 'z-50'
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalBody>
              <div className="p-4 pt-4 flex flex-col">
                <div className="px-4 font-bold">
                  {mode === 'add' ? 'Add ' : 'Edit '}Payment Option
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Payment Type
                    </Label>
                    {!paymentMethodsLoading && (
                      <Select
                        className="max-w-xs col-span-3"
                        placeholder="Select available payment type"
                        selectionMode="single"
                        selectedKeys={selectedPaymentMethodKey}
                        onSelectionChange={(keys) => {
                          const selectedKeys = Array.from(keys) as string[];
                          setSelectedPaymentMethodKey(selectedKeys);
                          const selectedItem = paymentMethodsData?.find(
                            (item) => item.id === selectedKeys[0]
                          );
                          if (selectedItem) {
                            setSelectedPaymentMethodName(
                              selectedItem.payment_title
                            );
                            setTitle(selectedItem.payment_title);
                          } else {
                            setSelectedPaymentMethodName(null);
                          }
                        }}
                        renderValue={(items) => {
                          return items.map((item) => (
                            <div key={item.key} className="flex items-center gap-2">
                              <span className="truncate">{selectedPaymentMethodName}</span>
                            </div>
                          ));
                        }}
                      >
                        {paymentMethodsData
                          // ?.filter((item) =>
                          //   item.webboFuncId === 0 || // Always show "Others"
                          //   (
                          //     mode === 'edit'
                          //       ? item.id === selectedPaymentMethodKey[0] ||
                          //         !paymentOptionsData?.some(
                          //           (po) => po.paymentMethod_id === item.id
                          //         )
                          //       : !paymentOptionsData?.some(
                          //           (po) => po.paymentMethod_id === item.id
                          //         )
                          //   )
                          // )
                          .map((item) => (
                            <SelectItem key={item.id} className="font-bold">
                              <div className="flex items-center gap-2">
                                <img src={item.image_base64} className="w-6 h-6 object-contain rounded-sm" />
                                <div>{item.payment_title}</div>
                              </div>
                            </SelectItem>
                          ))}
                      </Select>
                    )}
                  </div>
                  {paymentMethodsData?.find(
                    (item) => item.id === selectedPaymentMethodKey[0]
                  )?.payment_title === 'Other' ? (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Title
                      </Label>
                      <Input
                        className="col-span-3"
                        value={title !== 'Other' ? title : ''}
                        placeholder={title === 'Other' ? 'Enter payment title' : title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Remark
                      </Label>
                      <Input
                        className="col-span-3"
                        value={titleRemark}
                        placeholder={'Enter remark for this payment'}
                        onChange={(e) => setTitleRemark(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right capitalize">
                      Payment for POS
                    </Label>
                    <Switch
                      checked={isActivePos_state}
                      onCheckedChange={() =>
                        setIsActivePos_state(!isActivePos_state)
                      }
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right capitalize">
                      Payment for Ordering
                    </Label>
                    <Switch
                      checked={isActiveOrdering_state}
                      onCheckedChange={() =>
                        setIsActiveOrdering_state(!isActiveOrdering_state)
                      }
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right capitalize">
                      Process change
                    </Label>
                    <Switch
                      checked={hasChange_state}
                      onCheckedChange={() =>
                        setHasChange_state(!hasChange_state)
                      }
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      Cover Price ({defaultCurrency})
                    </Label>
                    <Input
                      className="col-span-3"
                      type="number"
                      value={formatPrice(coverPrice)}
                      onChange={handleCoverPriceChange}
                    />
                  </div>

                  {/* <hr className="text-gray-400 my-2 dark:text-neutral-500"></hr> */}
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="mx-4">
              {/* {mode === 'edit' && (
                <Button
                  type="submit"
                  onClick={() => handleDelete(itemId)}
                  className="font-bold my-4 bg-red-500"
                >
                  Delete
                </Button>
              )} */}
              <Button
                type="submit"
                onClick={
                  mode === 'add' ? handleInsert : () => handleUpdate(itemId)
                }
                className="font-bold my-4"
              >
                {mode === 'add' ? 'Add' : 'Edit'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
