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
import { Input, useDisclosure } from '@heroui/react';
import {
  CircleDollarSign,
  FileIcon,
  Link,
  ListRestart,
  LoaderCircle,
  MailIcon,
  Pencil,
  PenLine,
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
import Dinero from 'dinero.js';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { getCategoryQueriesSWR } from '@/supabase/queries/categoryQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';
import { toast } from '@/components/hooks/use-toast';
import { toast as toastSonner } from 'sonner';
import { ToastAction } from '@/components/ui/toast';
import {
  getModifierByIdQueriesSWR,
  getModifierGroupQueriesSWR
} from '@/supabase/queries/modifiersQueriesSWR';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
  mode: 'edit' | 'add';
  modifierID?: string;
}

export default function ModifierModifyPage(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const modifierID = pathname?.split('/')[5] || props.modifierID;
  const editable = pathname?.split('/')[4] === 'editItem';

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const defaultCurrency = companySchemaData?.currency || 'USD';

  const {
    modifierGroupData,
    refreshModifierGroup,
    loading: modifierGroupLoading
  } = getModifierGroupQueriesSWR(companySchemaData?.company_schema);

  const {
    modifierByIdData,
    refreshModifierById,
    loading: modifierByIdLoading,
    error: modifierByIdError
  } = props.mode === 'edit' &&
  getModifierByIdQueriesSWR(companySchemaData?.company_schema, modifierID);
  // itemByIdError && alert(itemByIdError);
  // itemByIdData && alert(JSON.stringify(itemByIdData));

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [priceValue, setPriceValue] = useState(
    props.mode === 'edit' && modifierByIdData
      ? Dinero({
          amount: modifierByIdData.price || 0,
          currency: defaultCurrency
        }).toFormat('0.00')
      : ''
  );
  const [file, setFile] = useState<string>();
  const [fileEnter, setFileEnter] = useState(false);

  const [name, setName] = useState(
    modifierByIdData ? modifierByIdData.name : ''
  );
  const [nameCn, setNameCn] = useState(
    modifierByIdData ? modifierByIdData.name_chinese : ''
  );
  const [description, setDescription] = useState(
    modifierByIdData ? modifierByIdData.description : ''
  );
  const [group, setGroup] = useState(
    modifierByIdData ? modifierByIdData.group_id : ''
  );

  useEffect(() => {
    if (modifierByIdData) {
      setName(modifierByIdData.name);
      setNameCn(modifierByIdData.name_chinese);
      setDescription(modifierByIdData.description);
      setGroup(modifierByIdData.group_id || null);
      setPriceValue(
        Dinero({
          amount: modifierByIdData.additional_pricing,
          currency: defaultCurrency
        }).toFormat('0.00')
      );
    }
  }, [modifierByIdData, modifierByIdLoading]);

  const formatPrice = (amount: string) => {
    const numberValue = Math.max(0, parseFloat(amount));
    const dineroObject = Dinero({
      amount: numberValue || 0,
      currency: defaultCurrency
    }).toFormat('0.00');
    return dineroObject;
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    const formattedValue = formatPrice(input);
    setPriceValue(formattedValue);
  };

  const supabase = createClient();
  const handleInsertItem = async () => {
    if (!name) {
      alert('Please fill in name');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('modifiers')
        .insert([
          {
            name: name,
            name_chinese: nameCn,
            description: description,
            // additional_pricing: Dinero({
            //   amount: parseInt((priceValue || '0').replace(/\D/g, '')),
            //   currency: defaultCurrency
            // }).getAmount(),
            group_id: group || null
          }
        ])
        .select();

      if (error) throw error;

      toast({
        title: 'Inserted modifier successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
      clearState();
    } catch (error) {
      alert('Error inserting modifier:' + JSON.stringify(error));
    }
  };

  const handleUpdateItem = async () => {
    if (!name) {
      alert('Please fill in name');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('modifiers')
        .update([
          {
            name: name,
            name_chinese: nameCn,
            description: description,
            // additional_pricing: Dinero({
            //   amount: parseInt((priceValue || '0').replace(/\D/g, '')),
            //   currency: defaultCurrency
            // }).getAmount(),
            group_id: group || null,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', modifierID)
        .select();

      if (error) throw error;

      toast({
        title: 'Updated modifier successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
      // toastSonner("Event has been created", {
      //   description: "Sunday, December 03, 2023 at 9:00 AM",
      //   action: {
      //     label: "Undo",
      //     onClick: () => console.log("Undo"),
      //   },
      // })
      // toastSonner.success('Event has been created')
    } catch (error) {
      alert('Error update modifier:' + JSON.stringify(error));
    }
  };

  // const [modifiers, setModifiers] = useState([
  //   { id: 1, name: 'Existing Modifier 1', isNew: false },
  //   { id: 2, name: 'Existing Modifier 2', isNew: false }
  // ]);

  // const handleAddModifier = () => {
  //   setModifiers([...modifiers, { id: Date.now(), name: '', isNew: true }]);
  // };

  // const handleInputChange = (id, value) => {
  //   setModifiers((prevModifiers) =>
  //     prevModifiers.map((modifier) =>
  //       modifier.id === id ? { ...modifier, name: value } : modifier
  //     )
  //   );
  // };

  // const handleCancelModifier = (id) => {
  //   setModifiers((prevModifiers) =>
  //     prevModifiers.filter((modifier) => modifier.id !== id)
  //   );
  // };

  const clearState = () => {
    setName('');
    setNameCn('');
    setDescription('');
    setPriceValue('');
    setGroup('');
    setFile('');
  };

  return (
    <>
      <DashboardLayout user={props.user} userDetails={props.userDetails}>
        {modifierByIdLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg font-medium">
              <div className=" text-zinc-500 dark:text-zinc-200 pb-4">
                {props.mode === 'edit'
                  ? 'Update modifier details'
                  : 'Please fill the form below to add a new modifier'}
              </div>
              {/* <div>{itemByIdError && JSON.stringify(itemByIdError)+ 'test'}</div>
              <div>{itemByIdData && JSON.stringify(itemByIdData)+ 'test'}</div> */}
              <div className="flex flex-col gap-4 ">
                {/* <Input
                  label="Item Name"
                  labelPlacement="outside-left"
                  placeholder="Chicken Chop"
                  startContent={
                    <MailIcon className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                  }
                  type="text"
                /> */}
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Modifier Name
                  </label>
                  <Input
                    placeholder="Extra..."
                    onChange={(e) => setName(e.target.value)}
                    value={name}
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
                    placeholder="Used..."
                    onChange={(e) => setDescription(e.target.value)}
                    value={description}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                {/* <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Group</label>
                  <Select
                    value={group}
                    onValueChange={(value) => setGroup(value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a modifier group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None</SelectItem>
                      {modifierGroupData?.map((group) => (                        <SelectItem key={group.id} value={group.id}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div> */}
                {/* <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Additional Price
                  </label>
                  <Input
                    placeholder="0"
                    value={priceValue}
                    onChange={handlePriceChange}
                    startContent={
                      <CircleDollarSign className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="number"
                    className="flex-1"
                  />
                </div> */}
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>
              <p className="md:w-32 whitespace-normal mb-4 font-semibold">
                  Translations
                </p>
              <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                <label className="md:w-32 whitespace-normal">
                  Name (CN)
                </label>
                <Input
                  placeholder="加冰..."
                  onChange={(e) => setNameCn(e.target.value)}
                  value={nameCn}
                  startContent={
                    <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                  }
                  type="text"
                  className="flex-1"
                />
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
          </div>
        )}
      </DashboardLayout>
      <ConfirmationModal
        title={'Edit Item - ' + name}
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
