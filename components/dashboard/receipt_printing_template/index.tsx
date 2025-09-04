/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import {
  Chip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure
} from '@heroui/react';
import {
  Boxes,
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  Info,
  ListRestart,
  LoaderCircle,
  Pencil,
  TicketX,
  Trash2
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import React from 'react';
import { cn } from '@/lib/utils';
import {
  getPosDetailByIdQueriesSWR,
  getPosDetailsQueriesSWR,
  getPosDetailsQueriesSWR_InfiniteScroll,
  getPosDetailsQueriesSWR_length
} from '@/supabase/queries/posDetailsQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { ConfirmationModal } from '@/components/confirmationModal';
import { PosIdentifierDetailPopup } from './posIdentifierDetailPopup';
import { PosIdentifierModifyPopup } from './posIdentifierModifyPopup';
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
import { getOutletsQueriesSWR } from '@/supabase/queries/outletsQueriesSWR';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function ReceiptPrintingTemplateMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);

  const [selectedPosDetailId, setSelectedPosDetailId] = useState(
    localStorage.getItem('selectedPosDetailId') || ''
  );
  const [custDisp, setCustDisp] = useState({
    custDisp1: '',
    custDisp2: ''
  });
  const [receiptFields, setReceiptFields] = useState({
    rcpt_header: Array(6).fill(''),
    rcpt_footer: Array(12).fill('')
  });

  const handleInputChange_custDisp = (num, value) => {
    setCustDisp((prev) => ({
      ...prev,
      [`custDisp${num}`]: value
    }));
  };
  const handleInputChange_receiptFields = (type, index, value) => {
    setReceiptFields((prev) => ({
      ...prev,
      [type]: prev[type].map((item, i) => (i === index ? value : item))
    }));
  };

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);

  const {
    posDetailsData: posDetailsData,
    refreshPosDetails: refreshPosDetails,
    loading: posDetailsLoading
  } = getPosDetailsQueriesSWR(companySchemaData?.company_schema);

  const {
    outletsData,
    refreshOutlets,
    loading: outletsLoading,
    error: outletsError
  } = getOutletsQueriesSWR(companySchemaData?.company_schema);

  const {
    posDetailByIdData,
    refreshPosDetailById,
    loading: posDetailByIdLoading,
    error: posDetailByIdError
  } = getPosDetailByIdQueriesSWR(
    companySchemaData?.company_schema,
    selectedPosDetailId
  );

  useEffect(() => {
    if (posDetailByIdData) {
      setCustDisp({
        custDisp1: posDetailByIdData.custDisp1 || '',
        custDisp2: posDetailByIdData.custDisp2 || ''
      });
      setReceiptFields({
        rcpt_header: Array.from(
          { length: 6 },
          (_, i) => posDetailByIdData[`rcpt_header${i + 1}`] || ''
        ),
        rcpt_footer: Array.from(
          { length: 12 },
          (_, i) => posDetailByIdData[`rcpt_footer${i + 1}`] || ''
        )
      });
    }
  }, [posDetailByIdData]);

  const supabase = createClient();

  const handleUpdate = async (itemId: any) => {
    try {
      const updateData = {
        ...custDisp,
        ...Object.fromEntries(
          receiptFields.rcpt_header.map((value, index) => [
            `rcpt_header${index + 1}`,
            value
          ])
        ),
        ...Object.fromEntries(
          receiptFields.rcpt_footer.map((value, index) => [
            `rcpt_footer${index + 1}`,
            value
          ])
        )
      };

      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('pos_details')
        .update(updateData)
        .eq('id', itemId);

      if (error) throw error;
      refreshPosDetailById();
      toast({
        title: 'Updated successfully!'
      });
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const modalDisclosure_add = useDisclosure();
  const modalDisclosure_edit = useDisclosure();
  const modalDisclosure1 = useDisclosure();
  const modalDisclosure_details = useDisclosure();

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const handleOpenModal_detail = (itemId: string) => {
    setSelectedItemId(itemId);
    modalDisclosure_details.onOpen();
  };

  const [visiblePins, setVisiblePins] = useState<{ [key: string]: boolean }>(
    {}
  );
  const toggleVisibility = (id: string) => {
    setVisiblePins((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {posDetailByIdLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="font-medium text-zinc-500 pt-2 dark:text-zinc-200 flex flex-row gap-1">
              <Info />
              For POS to printing receipt
            </div>

            {posDetailsData && (
              <div className="my-5">
                {/* <div>{selectedPosDetailId}</div> */}
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-[200px] justify-between"
                    >
                      {selectedPosDetailId
                        ? (() => {
                            const selectedPosDetail = posDetailsData?.find(
                              (posDetail) =>
                                posDetail.id === selectedPosDetailId
                            );
                            return selectedPosDetail
                              ? `${selectedPosDetail.pos_id} - ${selectedPosDetail.pos_title}`
                              : 'Select POS ID...';
                          })()
                        : 'Select POS ID...'}
                      <ChevronsUpDown className="opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[200px] p-0">
                    <Command>
                      <CommandInput
                        placeholder="Search POS ID..."
                        className="h-9"
                      />
                      <CommandList>
                        <CommandEmpty>No POS ID found.</CommandEmpty>
                        <CommandGroup>
                          {posDetailsData?.map((item) => (
                            <CommandItem
                              key={item.id}
                              value={item.pos_id}
                              onSelect={(currentValue) => {
                                setSelectedPosDetailId(
                                  currentValue ===
                                    posDetailsData?.find(
                                      (posDetail) =>
                                        posDetail.id === selectedPosDetailId
                                    )?.pos_id
                                    ? ''
                                    : posDetailsData?.find(
                                        (posDetail) =>
                                          posDetail.pos_id === currentValue
                                      )?.id
                                );
                                localStorage.setItem(
                                  'selectedPosDetailId',
                                  currentValue ===
                                    posDetailsData?.find(
                                      (posDetail) =>
                                        posDetail.id === selectedPosDetailId
                                    )?.pos_id
                                    ? ''
                                    : posDetailsData?.find(
                                        (posDetail) =>
                                          posDetail.pos_id === currentValue
                                      )?.id
                                );
                                setOpen(false);
                              }}
                            >
                              {item.pos_id} - {item.pos_title}
                              <Check
                                className={cn(
                                  'ml-auto',
                                  selectedPosDetailId === item.id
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
                {/* <div>{JSON.stringify(posDetailByIdData, null, 2)}</div> */}
              </div>
            )}

            {posDetailByIdLoading ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {posDetailByIdData ? (
                  <div className="my-5 flex gap-0 flex-col xl:flex-row w-full">
                    {/* <div>Receipt design - {selectedPosDetailId}</div> */}

                    <div className="w-[300px]">
                      <div
                        className="zigzag"
                        style={{
                          height: '20px',
                          width: '100%',
                          background:
                            'linear-gradient(-135deg, #fff 5px, transparent 0) 0 5px, linear-gradient(135deg, #fff 5px, #D3D3D3 0) 0 5px',
                          backgroundColor: '#fff',
                          backgroundPosition: 'left bottom',
                          backgroundRepeat: 'repeat-x',
                          backgroundSize: '10px 10px',
                          boxShadow: 'inset 0 1px 0 #fff'
                        }}
                      ></div>
                    </div>

                    <div className="w-[300px] p-4 bg-white border-x-1 border-gray-200 shadow-sm relative overflow-hidden">
                      <div className="text-center mb-4">
                        <div className="mb-4">
                          {[1, 2].map((num) => (
                            <input
                              key={num}
                              type="text"
                              maxLength={26}
                              placeholder={num === 1 ? 'Title 1' : 'Title 2'}
                              className={`w-full text-center ${
                                num === 1
                                  ? 'font-bold text-md'
                                  : 'font-bold text-md'
                              }`}
                              value={custDisp[`custDisp${num}`]}
                              onChange={(e) =>
                                handleInputChange_custDisp(num, e.target.value)
                              }
                            />
                          ))}
                          {receiptFields.rcpt_header.map((value, index) => (
                            <input
                              key={`header-${index}`}
                              type="text"
                              maxLength={26}
                              placeholder={`Header ${index + 1}`}
                              className="w-full text-center text-sm text-gray-600 mb-1"
                              value={value}
                              onChange={(e) =>
                                handleInputChange_receiptFields(
                                  'rcpt_header',
                                  index,
                                  e.target.value
                                )
                              }
                            />
                          ))}
                        </div>
                      </div>
                      <div className="py-2">
                        <div className="flex flex-row justify-between">
                          <p className="text-xs">Pax: 1</p>
                          <p className="text-xs">OP: User</p>
                          <p className="text-xs">POS: POS001</p>
                        </div>
                        <div className="flex flex-row justify-between">
                          <p className="text-xs">RcptNo#: #0-000001</p>
                          <p className="text-xs">
                            {new Date().toLocaleDateString() +
                              ', ' +
                              new Date().toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                              })}
                          </p>
                        </div>
                      </div>
                      <div className="py-2 border-t border-b border-gray-200">
                        <div className="flex justify-between text-sm mb-1">
                          <span>2</span>
                          <span>Product 1</span>
                          <span></span>
                          <span>$10.00</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>1</span>
                          <span>Product 2</span>
                          <span></span>
                          <span>$10.00</span>
                        </div>
                      </div>
                      <div className="border-b border-gray-200 pt-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Subtotal:</span>
                          <span>$30.00</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Tax:</span>
                          <span>$2.50</span>
                        </div>
                      </div>
                      <div className="border-b border-gray-200 pt-2 text-xs">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Total:</span>
                          <span>$32.50</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>CASH:</span>
                          <span>$32.50</span>
                        </div>
                      </div>

                      <div className="text-center mt-4">
                        {receiptFields.rcpt_footer.map((value, index) => (
                          <input
                            key={`footer-${index}`}
                            type="text"
                            maxLength={26}
                            placeholder={`Footer ${index + 1}`}
                            className="w-full text-center text-sm text-gray-600 mb-1"
                            value={value}
                            onChange={(e) =>
                              handleInputChange_receiptFields(
                                'rcpt_footer',
                                index,
                                e.target.value
                              )
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="w-[300px]">
                      <div
                        className="zigzag"
                        style={{
                          height: '20px',
                          width: '100%',
                          background:
                            'linear-gradient(-135deg, #D3D3D3 5px, transparent 0) 0 5px, linear-gradient(135deg, #D3D3D3 5px, #fff 0) 0 5px',
                          backgroundColor: '#fff',
                          backgroundPosition: 'left top',
                          backgroundRepeat: 'repeat-x',
                          backgroundSize: '10px 10px',
                          boxShadow: 'inset 0 1px 0 #fff'
                        }}
                      ></div>
                    </div>

                    <div className="flex justify-start mt-5 flex-row gap-2">
                      <Button
                        className="font-bold"
                        onClick={() => handleUpdate(selectedPosDetailId)}
                      >
                        <Pencil className="stroke-2" />
                        Edit
                      </Button>

                      <Button
                        className="font-bold"
                        variant="secondary"
                        // onClick={clearState}
                      >
                        <ListRestart className="stroke-2" />
                        Reset
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full h-[200px] capitalize">
                    <p>No POS ID available</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <PosIdentifierModifyPopup
          mode={'edit'}
          itemId={selectedItemId}
          isOpen={modalDisclosure_edit.isOpen}
          onOpenChange={modalDisclosure_edit.onClose}
        />
        <PosIdentifierModifyPopup
          mode={'add'}
          isOpen={modalDisclosure_add.isOpen}
          onOpenChange={modalDisclosure_add.onClose}
        />
        {selectedItemId && (
          <PosIdentifierDetailPopup
            itemId={selectedItemId}
            isOpen={modalDisclosure_details.isOpen}
            onOpenChange={modalDisclosure_details.onClose}
          />
        )}
      </DashboardLayout>
    </>
  );
}
