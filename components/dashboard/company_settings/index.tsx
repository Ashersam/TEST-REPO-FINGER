/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { Input, useDisclosure } from '@heroui/react';
import { Check, ChevronsUpDown, LoaderCircle, PenLine } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import React from 'react';
import { cn } from '@/lib/utils';
import {
  getPromoCodesQueriesSWR,
  getPromoCodesQueriesSWR_InfiniteScroll,
  getPromoCodesQueriesSWR_length
} from '@/supabase/queries/promoCodesQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { toast } from '@/components/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import currencyCodes from 'currency-codes';
import currencyCodesData from 'currency-codes/data';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import getSymbolFromCurrency from 'currency-symbol-map';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function CompanySettingsMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);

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

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const supabase = createClient();

  const modalDisclosure = useDisclosure();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const handleOpenModal = (itemId: string) => {
    setSelectedItemId(itemId);
    modalDisclosure.onOpen();
  };

  const [selectedCurrency, setSelectedCurrency] = useState(
    companySchemaData ? companySchemaData.currency : ''
  );
  const [description, setDescription] = useState(
    companySchemaData ? companySchemaData.description : ''
  );
  const [companyTitle, setCompanyTitle] = useState(
    companySchemaData ? companySchemaData.title : ''
  );
  const [location, setLocation] = useState(
    companySchemaData ? companySchemaData.location : ''
  );
  useEffect(() => {
    if (companySchemaData) {
      setSelectedCurrency(companySchemaData.currency);
      setDescription(companySchemaData.description);
      setLocation(companySchemaData.location);
      setCompanyTitle(companySchemaData.title);
    }
  }, [companySchemaData]);

  const handleCurrencyChange = async (currency: string) => {
    setSelectedCurrency(currency);
    try {
      const { data, error } = await supabase
        .from(`companies`)
        .update([
          {
            currency: currency
          }
        ])
        .eq('short_id', companyID);

      if (error) throw error;

      toast({
        title: 'Updated currency!'
      });
      // refreshPromoCodess_lazyLoad();
    } catch (error) {
      alert('Error update currency:' + JSON.stringify(error));
    }
  };

  const handleUpdate_companyDescription = async () => {
    try {
      const { data, error } = await supabase
        .from(`companies`)
        .update([
          {
            description: description
          }
        ])
        .eq('short_id', companyID);

      if (error) throw error;
      refreshCompanySchema();
      toast({
        title: 'Updated description!'
      });
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate_companyTitle = async () => {
    try {
      const { data, error } = await supabase
        .from(`companies`)
        .update([
          {
            title: companyTitle
          }
        ])
        .eq('short_id', companyID);

      if (error) throw error;
      refreshCompanySchema();
      toast({
        title: 'Updated title!'
      });
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {promoCodesLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full">
              <></>
            </div>
            {companyLoading ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                <div className="flex flex-col">
                  {/* <div className="flex flex-row items-start md:items-center gap-1 md:gap-4 justify-between md:justify-start">
                    <label className="md:w-60 whitespace-normal flex ">
                      Test
                    </label>{' '}
                    <Switch
                      defaultChecked={
                        true
                        // promoCodeByIdData?.is_period_enabled ||
                        // activatePromoPeriod
                      }
                      // value={activatePromoPeriod}
                      // onCheckedChange={setActivatePromoPeriod}
                    />
                  </div> */}
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-2 mb-4">
                    <label className="w-full md:w-60 whitespace-normal">
                      Company Title
                    </label>
                    <div className="flex w-full md:w-auto items-center gap-2">
                    <Input
                      placeholder="Store ..."
                      // onChange={(e) => setDescription(e.target.value)}
                      value={companyTitle}
                      startContent={
                        <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                      }
                      type="text"
                      className="w-full"
                    />
                    <Button
                      type="submit"
                      onClick={
                        () => handleUpdate_companyTitle()
                      }
                      className="font-bold my-0"
                    >
                      {'Edit'}
                    </Button></div>
                  </div>
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-2 mb-4">
                    <label className="w-full md:w-60 whitespace-normal">
                      Company Description
                    </label>
                    <div className="flex w-full md:w-auto items-center gap-2">
                    <Input
                      placeholder="Description ..."
                      onChange={(e) => setDescription(e.target.value)}
                      value={description}
                      startContent={
                        <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                      }
                      type="text"
                      className="w-full"
                    />
                    <Button
                      type="submit"
                      onClick={
                        () => handleUpdate_companyDescription()
                      }
                      className="font-bold my-0"
                    >
                      {'Edit'}
                    </Button></div>
                  </div>
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-2 mb-4">
                    <label className="w-full md:w-60 whitespace-normal">
                      Location
                    </label>
                    <div className="flex w-full md:w-auto items-center gap-2">
                    <Input
                      placeholder="Located ..."
                      onChange={(e) => setLocation(e.target.value)}
                      value={location}
                      startContent={
                        <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                      }
                      type="text"
                      className="w-full"
                    />
                    <Button
                      type="submit"
                      onClick={
                        () => handleUpdate_companyDescription()
                      }
                      className="font-bold my-0"
                    >
                      {'Edit'}
                    </Button></div>
                  </div>
                  <div className="flex flex-row items-start md:items-center gap-1 md:gap-4 justify-between md:justify-start">
                    <label className="md:w-60 whitespace-normal flex ">
                      Currency
                    </label>
                    {/* <div>{currencyCodes.codes()}</div> */}
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={open}
                          className="w-[200px] justify-between"
                        >
                          {selectedCurrency
                            ? `${selectedCurrency} - ${getSymbolFromCurrency(selectedCurrency)}`
                            : 'Select currency...'}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0">
                        <Command>
                          <CommandInput
                            placeholder="Search currency..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>No currency found.</CommandEmpty>
                            <CommandGroup>
                              {currencyCodesData?.map((currency) => (
                                <CommandItem
                                  key={currency.number}
                                  value={currency.code}
                                  onSelect={(currentValue) => {
                                    handleCurrencyChange(currentValue);
                                    setOpen(false);
                                  }}
                                >
                                  {getSymbolFromCurrency(currency.code)
                                    ? `${currency.code} - ${getSymbolFromCurrency(currency.code)}`
                                    : currency.code}
                                  <Check
                                    className={cn(
                                      'ml-auto',
                                      selectedCurrency === currency.code
                                        ? 'opacity-100'
                                        : 'opacity-0'
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </DashboardLayout>
    </>
  );
}
