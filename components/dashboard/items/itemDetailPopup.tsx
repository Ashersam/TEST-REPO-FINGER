'use client';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip
} from '@heroui/react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import {
  getItemByIdQueriesSWR,
  getItemsQueriesSWR
} from '@/supabase/queries/itemsQueriesSWR';
import moment from 'moment';
import Dinero from 'dinero.js';
import currencyCodes from 'currency-codes'; 
import {
  Blocks,
  Boxes,
  Check,
  CircleDollarSign,
  Package,
  Settings2,
  X
} from 'lucide-react';
import getSymbolFromCurrency from 'currency-symbol-map';
import { useEffect, useState } from 'react';
import { getItemOutletStockQueriesSWR } from '@/supabase/queries/itemOutletStockQueriesSWR';

export function ItemDetailPopup({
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
  const defaultCurrency = companySchemaData?.currency || 'MYR';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const {
    itemByIdData,
    refreshItemById,
    loading: itemByIdLoading,
    error: itemByIdError
  } = getItemByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  // const handleInsert = async () => {
  //   try {
  //     const { data, error } = await supabase
  //       .schema(companySchemaData.company_schema)
  //       .from('items')
  //       .insert([
  //         {
  //           title_name: (document.getElementById('name') as HTMLInputElement)
  //             .value,
  //           description: (
  //             document.getElementById('description') as HTMLInputElement
  //           ).value,
  //           price: parseFloat(
  //             (document.getElementById('price') as HTMLInputElement).value
  //           ),
  //           plu_no: 'pluNew01',
  //           category_id: '8',
  //           image_url: '',
  //           enable_modifier_group: false
  //         }
  //       ])
  //       .select();

  //     if (error) throw error;
  //     refreshItems();
  //     onOpenChange(false);
  //     alert('Item inserted:' + data);
  //   } catch (error) {
  //     alert('Error inserting item:' + JSON.stringify(error));
  //   }
  // };

  const itemSettings = [
    { key: 'has_stock_count', label: 'Show stock count' },
    { key: 'isOpenItem', label: 'Custom price in POS' },
    { key: 'isDiscountable', label: 'Able to be discounted' }
  ];

  const {
      itemStockData,
      refreshItemStockData,
      loading: itemStockLoading,
      error: itemStockError
    } = getItemOutletStockQueriesSWR(companySchemaData?.company_schema, itemId);

  const [stockData, setStockData] = useState({});
    useEffect(() => {
      if (itemStockData) {
        const mappedData: { [key: string]: number } = {};
        itemStockData.forEach((stock) => {
          if (stock.outlet_id) {
            mappedData[stock.outlets.name] = stock.stock_qty;
          }
        });
        setStockData(mappedData);
      } else {
        console.log('itemStockData: '+itemStockError);
      }
    }, [itemStockData]);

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
              {(itemByIdData.image_base64 || itemByIdData.image_url) && (
                <img
                  src={itemByIdData.image_base64 || itemByIdData.image_url}
                  alt={itemByIdData.title_name}
                  className="aspect-video md:h-40 w-full object-cover rounded-xl"
                />
              )}
              <div
                className={`p-4 ${!(itemByIdData.image_base64 || itemByIdData.image_url) ? 'pt-4' : 'pt-0'}`}
              >
                <div className="flex flex-row mb-2 gap-2 items-center">
                  <div className="font-bold text-xl">
                    {itemByIdData.title_name}
                  </div>
                  <div className="text-sm uppercase">
                    ({itemByIdData.plu_no})
                  </div>
                </div>
                <div className="mb-4">{itemByIdData.description}</div>
                <div className="flex gap-2 mb-4">
                  <Boxes />
                  {'Category: '}
                  {itemByIdData.categories.name}
                </div>
                <div className="flex gap-2 mb-4">
                  <CircleDollarSign />
                  {getSymbolFromCurrency(defaultCurrency)}
                  {Dinero({
                    amount: itemByIdData.price,
                    currency: defaultCurrency,
                    precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                  }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                </div>

                {itemByIdData.rel_items_modifiers &&
                  itemByIdData.rel_items_modifiers.length > 0 && (
                    <div className="flex flex-col gap-2 mb-4 ">
                      <div className="flex flex-row gap-2 items-center">
                        <Blocks />
                        {'Modifiers for QR ordering: '}
                      </div>
                      <div className="flex flex-row gap-2 flex-wrap">
                        {itemByIdData.rel_items_modifiers?.map((modifier) => (
                          <Chip
                            key={modifier.modifiers.id}
                            size="sm"
                            variant="flat"
                            className="mr-0 font-bold"
                          >
                            {modifier.modifiers.name}
                            {/* {modifier.modifiers.additional_pricing > 0 &&
                            `+${getSymbolFromCurrency(defaultCurrency)}
                            ${Dinero({ amount: modifier.modifiers.additional_pricing, currency: defaultCurrency,
precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                            }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`) }).toFormat('0.00')}`} */}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}

                <hr className="text-gray-400 pt-3 dark:text-neutral-500"></hr>

                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex flex-row gap-2 font-bold">
                    <Settings2 />
                    {'Settings'}
                  </div>
                  {itemSettings.map((setting) => (
                    <div key={setting.key} className="flex items-center gap-2">
                      <span>{setting.label}</span>
                      {itemByIdData?.[setting.key] ? (
                        <Check
                          size={16}
                          className="text-green-500 bg-green-100 rounded-full"
                        />
                      ) : (
                        <X
                          size={16}
                          className="text-red-500 bg-red-300 rounded-full"
                        />
                      )}
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    Box Color:
                    <div
                      className="w-5 h-5 rounded"
                      style={{ backgroundColor: itemByIdData?.box_color }}
                    />
                  </div>
                </div>

                <hr className="text-gray-400 pt-4 dark:text-neutral-500"></hr>

                <div className="flex flex-col gap-2 mb-8">
                  <div className="flex flex-row gap-2 font-bold">
                    <Settings2 />
                    {'Inventory'}
                  </div>

                  {stockData && <div className="grid grid-cols-1 gap-2">
                    {Object.entries(stockData || {}).map(([location, quantity]) => (
                      <div key={location} className="flex">
                        <span className="font-medium">{location + ": "+ String(quantity)}</span>
                        {/* <span>{String(quantity)}</span> */}
                      </div>
                    ))}
                  </div>}

                  {!stockData && <div className="flex flex-row gap-2">
                    Stock qty: <Package />
                    {itemByIdData?.stock_qty || 0}
                  </div>}

                  <div></div>
                </div>

                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Last update:{' '}
                  {itemByIdData.updated_at
                    ? moment
                        .utc(itemByIdData?.updated_at)
                        .local()
                        .format('DD MMM YYYY hh:mm A')
                    : 'No time recorded'}
                </div>
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Created at:{' '}
                  {itemByIdData.created_at
                    ? moment
                        .utc(itemByIdData?.created_at)
                        .local()
                        .format('DD MMM YYYY hh:mm A')
                    : 'No time recorded'}
                </div>

                {/* {!item.enable_modifier_group &&
                  item.rel_items_modifiers &&
                  item.rel_items_modifiers.length > 0 && (
                    <div className="mb-4">
                      <CheckboxGroup
                        label="Select Options"
                        value={selectedModifiersIds}
                        onChange={handleModifierChange}
                        classNames={{
                          wrapper: "gap-1",
                        }}
                      >
                        {item.rel_items_modifiers?.map(
                          (
                            modifier: {
                              modifiers: {
                                additional_pricing: any;
                                name: string;
                                id: string;
                              };
                            },
                            index: number
                          ) => (
                            <>
                              <Checkbox
                                key={index}
                                aria-label={modifier.modifiers.name}
                                icon={<PlusIcon />}
                                classNames={{
                                  base: cn(
                                    "inline-flex max-w-md w-full bg-content1 m-0",
                                    "hover:bg-content2 items-center justify-start",
                                    "cursor-pointer rounded-lg p-2 border-2 border-transparent",
                                    "data-[selected=true]:border-primary"
                                  ),
                                  label: "w-full",
                                }}
                                value={modifier.modifiers.id}
                              >
                                <div className="w-full flex justify-between gap-2">
                                  <div className="flex flex-col gap-1">
                                    {modifier.modifiers.name}
                                  </div>
                                  <div className="flex flex-col items-end gap-1">
                                    <Chip size="sm" variant="flat">
                                      + ${modifier.modifiers.additional_pricing}
                                    </Chip>
                                  </div>
                                </div>
                              </Checkbox>
                            </>
                          )
                        )}
                      </CheckboxGroup>
                    </div>
                  )}

                {item.enable_modifier_group &&
                  item.rel_items_modifier_groups &&
                  item.rel_items_modifier_groups.length > 0 && (
                    <div className="flex flex-col gap-4 mb-4">
                      {item.rel_items_modifier_groups.map(
                        (modifierGroupWrapper: any, index: number) => {
                          const modifierGroup =
                            modifierGroupWrapper.modifier_groups;

                          return (
                            modifierGroup && (
                              <div
                                key={index}
                                className="flex flex-col gap-2 p-3 bg-secondary rounded-xl"
                              >
                                <CheckboxGroup
                                  value={selectedModifiersIds}
                                  onChange={handleModifierChange}
                                  classNames={{
                                    wrapper: "",
                                  }}
                                >
                                  <div className="flex flex-col gap-1">
                                    <h3 className="font-bold ">
                                      {modifierGroup.name || "Options"}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-300">
                                      {modifierGroup.description ||
                                        "Pick to select an options"}
                                    </p>
                                  </div>

                                  {modifierGroup.modifiers &&
                                    modifierGroup.modifiers.map(
                                      (modifier: any, modIndex: number) => (
                                        <Checkbox
                                          key={modIndex}
                                          aria-label={modifier.name}
                                          icon={<PlusIcon />}
                                          classNames={{
                                            base: cn(
                                              "inline-flex max-w-md w-full bg-content1 m-0",
                                              "hover:bg-content2 items-center justify-start",
                                              "cursor-pointer rounded-lg p-2 border-2 border-transparent",
                                              "data-[selected=true]:border-primary"
                                            ),
                                            label: "w-full",
                                          }}
                                          value={modifier.id}
                                        >
                                          <div className="w-full flex justify-between gap-2">
                                            <div className="flex flex-col gap-1">
                                              {modifier.name}
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                              <Chip size="sm" variant="flat">
                                                + ${modifier.additional_pricing}
                                              </Chip>
                                            </div>
                                          </div>
                                        </Checkbox>
                                      )
                                    )}
                                </CheckboxGroup>
                              </div>
                            )
                          );
                        }
                      )}
                    </div>
                  )} */}
              </div>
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
