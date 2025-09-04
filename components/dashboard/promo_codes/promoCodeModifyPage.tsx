/*eslint-disable*/
'use client';

import MainChart from '@/components/dashboard/main/cards/MainMonthlySalesChart';
import MainDashboardTable from '@/components/dashboard/main/cards/MainDashboardTable';
import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import {
  getItemByIdQueriesSWR,
  getItemsQueriesSWR
} from '@/supabase/queries/itemsQueriesSWR';
import tableDataUserReports from '@/variables/tableDataUserReports';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { DateRangePicker, Input, useDisclosure } from '@heroui/react';
import {
  CircleDollarSign,
  FileIcon,
  Link,
  ListRestart,
  LoaderCircle,
  MailIcon,
  Pencil,
  PenLine,
  Percent,
  Plus,
  TextCursorInput,
  X
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';
import { toast } from '@/components/hooks/use-toast';
import { toast as toastSonner } from 'sonner';
import { ToastAction } from '@/components/ui/toast';
import {
  getPromoCodeByIdQueriesSWR,
  getPromoCodesQueriesSWR
} from '@/supabase/queries/promoCodesQueriesSWR';
import { getTableByIdQueriesSWR } from '@/supabase/queries/tablesQueriesSWR';
import { Switch } from '@/components/ui/switch';
import { CalendarDate, parseDate, today } from '@internationalized/date';
import Dinero from 'dinero.js';
import currencyCodes from 'currency-codes';
import getSymbolFromCurrency from 'currency-symbol-map';
// import { DateRangePicker } from '@/components/ui/date-range-picker';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
  mode: 'edit' | 'add';
  ID?: string;
}

export default function PromoCodesModifyPage(props: Props) {
  const pathtitle = usePathname();
  const companyID = pathtitle?.split('/')[2];
  const ID = pathtitle?.split('/')[5] || props.ID;
  const editable = pathtitle?.split('/')[4] === 'editItem';

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);

  const {
    promoCodesData,
    refreshPromoCodes,
    loading: promoCodesLoading,
    error: promoCodesError
  } = getPromoCodesQueriesSWR(companySchemaData?.company_schema);

  const {
    promoCodeByIdData,
    refreshPromoCodeById,
    loading: promoCodeByIdLoading,
    error: promoCodeByIdError
  } = props.mode === 'edit' &&
  getPromoCodeByIdQueriesSWR(companySchemaData?.company_schema, ID);
  // itemByIdError && alert(itemByIdError);
  // itemByIdData && alert(JSON.stringify(itemByIdData));

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [title, setTitle] = useState(
    promoCodeByIdData ? promoCodeByIdData.title : ''
  );
  const [description, setDescription] = useState(
    promoCodeByIdData ? promoCodeByIdData.description : ''
  );
  const [promoCode, setPromoCode] = useState(
    promoCodeByIdData ? promoCodeByIdData.promo_code : ''
  );
  const [promoType, setPromoType] = useState(
    promoCodeByIdData ? promoCodeByIdData.discount_type : ''
  );
  const [promoPercentage, setPromoPercentage] = useState(
    promoCodeByIdData
      ? (promoCodeByIdData.discount_percentage * 100).toString()
      : ''
  );
  const [promoAmount, setPromoAmount] = useState(
    promoCodeByIdData ? promoCodeByIdData.discount_amount : ''
  );
  const [activate, setActivate] = useState(
    promoCodeByIdData ? promoCodeByIdData?.is_discount_active : true
  );
  const [activatePromoPeriod, setActivatePromoPeriod] = useState(
    promoCodeByIdData ? promoCodeByIdData.is_period_enabled : false
  );
  const [promodateRange, setPromoDateRange] = useState({
    start: promoCodeByIdData?.start_date
      ? new Date(promoCodeByIdData.start_date)
      : new Date(),
    end: promoCodeByIdData?.end_date
      ? new Date(promoCodeByIdData.end_date)
      : new Date()
  });

  useEffect(() => {
    if (promoCodeByIdData) {
      setTitle(promoCodeByIdData.title);
      setDescription(promoCodeByIdData.description);
      setPromoCode(promoCodeByIdData.promo_code);
      setPromoType(promoCodeByIdData.discount_type);
      setPromoPercentage(
        (promoCodeByIdData.discount_percentage * 100).toString()
      );
      setPromoAmount(promoCodeByIdData.discount_amount);
      setActivate(promoCodeByIdData.is_discount_active);
      setActivatePromoPeriod(promoCodeByIdData.is_period_enabled);
      setPromoDateRange({
        start: promoCodeByIdData.start_date
          ? new Date(promoCodeByIdData.start_date)
          : new Date(),
        end: promoCodeByIdData.end_date
          ? new Date(promoCodeByIdData.end_date)
          : new Date()
      });
    }
  }, [promoCodeByIdData, promoCodeByIdLoading]);

  const supabase = createClient();
  const handleInsertItem = async () => {
    if (!title) {
      alert('Please fill in title and select the promoCodes');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('promotional_codes')
        .insert([
          {
            title: title,
            description: description,
            promo_code: promoCode,
            discount_type: promoType,
            discount_percentage: parseInt(promoPercentage) / 100,
            // discount_amount: promoAmount,
            discount_amount: Dinero({
                          amount: parseInt((promoAmount || '0').replace(/\D/g, '')),
                          currency: defaultCurrency,
                          precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                        }).getAmount(),
            is_period_enabled: activatePromoPeriod,
            is_discount_active: activate || false,
            start_date: activatePromoPeriod ? promodateRange.start : null,
            end_date: activatePromoPeriod ? promodateRange.end : null
          }
        ])
        .select();

      if (error) throw error;

      toast({
        title: 'Inserted promoCodes successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
      clearState();
    } catch (error) {
      alert('Error inserting promoCodes:' + JSON.stringify(error));
    }
  };

  const handleUpdateItem = async () => {
    if (!title) {
      alert('Please fill in title and select the promoCodes');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('promotional_codes')
        .update([
          {
            title: title,
            description: description,
            // promo_code: promoCode, // Don't update promo_code
            discount_type: promoType,
            discount_percentage: parseInt(promoPercentage) / 100,
            discount_amount: Dinero({
              amount: parseInt((promoAmount || '0').replace(/\D/g, '')),
              currency: defaultCurrency,
              precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
            }).getAmount(),
            is_period_enabled: activatePromoPeriod,
            is_discount_active: activate || false,
            start_date: activatePromoPeriod ? promodateRange.start : null,
            end_date: activatePromoPeriod ? promodateRange.end : null,
            updated_at: new Date()
          }
        ])
        .eq('id', ID)
        .select();

      if (error) throw error;

      toast({
        title: 'Updated promo code successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
    } catch (error) {
      alert('Error update promoCodes:' + JSON.stringify(error));
    }
  };

  const clearState = () => {
    setTitle('');
    setDescription('');
    setPromoCode('');
    setActivate(false);
    setPromoType('');
    setPromoPercentage('');
    setPromoAmount('');
    setActivatePromoPeriod(false);
    setPromoDateRange({ start: new Date(), end: new Date() });
  };

  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const formatPrice = (amount: string) => {
    const numberValue = Math.max(0, parseFloat(amount));
    const dineroObject = Dinero({
      amount: numberValue || 0,
      currency: defaultCurrency,
      precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
    }).toFormat(defaultCurrency === 'IDR' ? '00' : currencyInfo?.digits === 0 ? '00' : `00.${'0'.repeat(currencyInfo?.digits ?? 2)}`);
    return dineroObject;
  };
    
  const handleCashAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    setPromoAmount(input);
  };

  return (
    <>
      <DashboardLayout user={props.user} userDetails={props.userDetails}>
        {promoCodeByIdLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg font-medium">
              <div className="text-zinc-500 dark:text-zinc-200 pb-4">
                {props.mode === 'edit'
                  ? 'Update Promo Code details'
                  : 'Please fill the form below to add a new promo code.'}
              </div>
              <div className="flex flex-col gap-4 ">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Title</label>
                  <Input
                    placeholder="Charges..."
                    onChange={(e) => setTitle(e.target.value)}
                    value={title}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Description
                  </label>
                  <Input
                    placeholder="..."
                    onChange={(e) => setDescription(e.target.value)}
                    value={description}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Promo code
                  </label>
                  <Input
                    placeholder="..."
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    value={promoCode}
                    disabled={props.mode === 'edit'}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Activation
                  </label>
                  <Switch
                    defaultChecked={
                      promoCodeByIdData?.is_discount_active || activate
                    }
                    value={promoCodeByIdData?.is_discount_active || activate}
                    onCheckedChange={setActivate}
                  />
                </div>{' '}
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>
              <div className="flex flex-col gap-4 ">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Promo Type
                  </label>
                  <Select
                    value={promoType}
                    onValueChange={(value) => setPromoType(value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Percentage">Percentage</SelectItem>
                      <SelectItem value="Amount">Fixed Amount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {promoType === 'Amount' && (
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                    <label className="md:w-32 whitespace-normal">
                      Fixed Amount
                    </label>
                    <Input
                      placeholder="..."
                      onChange={handleCashAmountChange}
                      value={formatPrice(promoAmount)}
                      startContent={
                        getSymbolFromCurrency(defaultCurrency)
                      }
                      type="number"
                      className="flex-1"
                    />
                  </div>
                )}
                {promoType === 'Percentage' && (
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                    <label className="md:w-32 whitespace-normal">
                      Percentage
                    </label>
                    <Input
                      placeholder="..."
                      onChange={(e) => {
                        const value = parseInt(
                          e.target.value.replace(/[^0-9]/g, '')
                        );
                        const limitedValue = Math.min(Math.max(value, 1), 100);
                        setPromoPercentage(limitedValue.toString());
                      }}
                      value={promoPercentage.toString()}
                      endContent={
                        <Percent className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                      }
                      type="number"
                      min="1"
                      max="100"
                      className="flex-1"
                    />
                  </div>
                )}
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>
              <div className="flex flex-col gap-4 ">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Promotion Period
                  </label>
                  <Switch
                    defaultChecked={
                      promoCodeByIdData?.is_period_enabled ||
                      activatePromoPeriod
                    }
                    value={activatePromoPeriod}
                    onCheckedChange={setActivatePromoPeriod}
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Date selection
                  </label>
                  {/* <DateRangePicker
                  onUpdate={(values) => setPromoDateRange(values.range)}
                  initialDateFrom={new Date().toISOString().split('T')[0]}
                  initialDateTo={new Date().toISOString().split('T')[0]}
                  align="center"
                  locale="en-GB"
                  showCompare={false}
                /> */}
                  <DateRangePicker
                    showMonthAndYearPickers
                    label="Date Range"
                    className="max-w-xs"
                    pageBehavior="single"
                    visibleMonths={2}
                    defaultValue={{
                      start: promodateRange?.start
                        ? new CalendarDate(
                            promodateRange.start.getFullYear(),
                            promodateRange.start.getMonth() + 1,
                            promodateRange.start.getDate()
                          )
                        : undefined,
                      end: promodateRange?.end
                        ? new CalendarDate(
                            promodateRange.end.getFullYear(),
                            promodateRange.end.getMonth() + 1,
                            promodateRange.end.getDate()
                          )
                        : undefined
                    }}
                    onChange={(values:any) => {
                      setPromoDateRange({
                        start: new Date(
                          values.start?.year,
                          values.start?.month - 1,
                          values.start?.day
                        ),
                        end: new Date(
                          values.end.year,
                          values.end.month - 1,
                          values.end.day,
                          23,
                          59,
                          59,
                          999
                        )
                      });
                    }}
                  />
                  {/* <div>{promodateRange.start}</div> */}
                  {/* <div>
                    {promodateRange?.start?.toISOString()} -{' '}
                    {promodateRange?.end?.toISOString()}{' '}
                    {promodateRange?.end?.toLocaleDateString()}
                  </div> */}
                </div>
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>
              <div className="flex justify-start mt-5 flex-row gap-2">
                <Button
                  className="font-bold"
                  onClick={
                    props.mode === 'edit' ? handleUpdateItem : handleInsertItem
                  }
                >
                  {props.mode === 'edit' ? (
                    <>
                      <Pencil className="stroke-2" />
                      Edit
                    </>
                  ) : (
                    <>
                      <Plus className="stroke-2" />
                      Add
                    </>
                  )}
                </Button>
                {props.mode !== 'edit' && (
                  <Button
                    className="font-bold"
                    variant="secondary"
                    onClick={clearState}
                  >
                    <ListRestart className="stroke-2" />
                    Reset
                  </Button>
                )}
              </div>
            </div>
            {/* <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
            <MainDashboardTable tableData={itemsData} />
          </div> */}

            <div className="h-[400px]"></div>
          </div>
        )}
      </DashboardLayout>
      <ConfirmationModal
        title={'Edit Item - ' + title}
        description={'Are you sure to update the item?'}
        isOpen={false}
        onOpenChange={function (isOpen: boolean): void {
          throw new Error('Function not implemented.');
        }}
        confirmFunction={function (): void {
          throw new Error('Function not implemented.');
        }}
      />
    </>
  );
}
