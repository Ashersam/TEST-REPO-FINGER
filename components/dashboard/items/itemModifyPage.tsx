/*eslint-disable*/
'use client';

import MainChart from '@/components/dashboard/main/cards/MainMonthlySalesChart';
import MainDashboardTable from '@/components/dashboard/main/cards/MainDashboardTable';
import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import {
  getItemByIdQueriesSWR,
  getItemsQueriesSWR,
  getItemsQueriesSWR_InfiniteScroll
} from '@/supabase/queries/itemsQueriesSWR';
import tableDataUserReports from '@/variables/tableDataUserReports';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { ItemDetailPopup } from './itemDetailPopup';
import { Input, useDisclosure } from '@heroui/react';
import {
  FileIcon,
  Fish,
  Link,
  ListRestart,
  LoaderCircle,
  MailIcon,
  Package,
  Pencil,
  PenLine,
  Plus,
  X
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useEffect, useState } from 'react';
import Dinero from 'dinero.js';
import currencyCodes from 'currency-codes';
import { getCategoryQueriesSWR } from '@/supabase/queries/categoryQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getModifiersQueriesSWR } from '@/supabase/queries/modifiersQueriesSWR';
import { cn } from '@/lib/utils';
import { MultiSelect } from '@/components/ui/multi-select';
import getSymbolFromCurrency from 'currency-symbol-map';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { SketchPicker } from 'react-color';
import { ColorPicker } from '@/components/ui/color-picker';
import { getOutletsQueriesSWR } from '@/supabase/queries/outletsQueriesSWR';
import { getItemOutletStockQueriesSWR } from '@/supabase/queries/itemOutletStockQueriesSWR';
import { getKpAssignsQueriesSWR } from '@/supabase/queries/kpAssignsQueriesSWR';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
  mode: 'edit' | 'add';
  itemId?: string;
}

export default function ItemsModifyPage(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const itemID = pathname?.split('/')[5] || props.itemId;
  const editable = pathname?.split('/')[4] === 'editItem';

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const {
    itemsData,
    refreshItems,
    loading: itemsLoading
  } = getItemsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);
  const {
    categoryData,
    refreshCategory,
    loading: categoryLoading
  } = getCategoryQueriesSWR(companySchemaData?.company_schema);

  const {
    itemByIdData,
    refreshItemById,
    loading: itemByIdLoading,
    error: itemByIdError
  } = props.mode === 'edit' &&
  getItemByIdQueriesSWR(companySchemaData?.company_schema, itemID);

  const {
    modifiersData,
    refreshModifiers,
    error: modifiersLengthError,
    loading: modifiersLoading
  } = getModifiersQueriesSWR(companySchemaData?.company_schema);

  const {
    outletsData,
    refreshOutlets,
    loading: outletsLoading,
    error: outletsError
  } = getOutletsQueriesSWR(companySchemaData?.company_schema);

  const {
    itemStockData,
    refreshItemStockData,
    loading: itemStockLoading,
    error: itemStockError
  } = getItemOutletStockQueriesSWR(companySchemaData?.company_schema, itemID);

  const {
    kpAssignsData,
    refreshKpAssigns,
    loading: kpAssignsLoading,
    error: kpAssignsError
  } = getKpAssignsQueriesSWR(companySchemaData?.company_schema);

  // itemByIdError && alert(itemByIdError);
  // itemByIdData && alert(JSON.stringify(itemByIdData));

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [priceValue, setPriceValue] = useState(
    props.mode === 'edit' && itemByIdData ? itemByIdData.price : ''
  );
  const [base64Image, setBase64Image] = useState<string>(
    itemByIdData ? itemByIdData.image_base64 : ''
  );
  const [fileEnter, setFileEnter] = useState(false);

  const [pluNo, setPluNo] = useState(itemByIdData ? itemByIdData.plu_no : '');
  const [name, setName] = useState(itemByIdData ? itemByIdData.title_name : '');
  const [description, setDescription] = useState(
    itemByIdData ? itemByIdData.description : ''
  );
  const [category, setCategory] = useState(
    itemByIdData ? itemByIdData.category_id : ''
  );
  const [categoryIntId, setCategoryIntId] = useState(
    itemByIdData ? itemByIdData.category_int_id : null
  );
  const [imageUrl, setImageUrl] = useState(
    itemByIdData ? itemByIdData.image_url : ''
  );
  const [modifiers, setModifiers] = useState(
    itemByIdData ? itemByIdData.rel_items_modifiers : []
  );
  const [boxColor, setBoxColor] = useState(
    itemByIdData ? itemByIdData.box_color : ''
  );
  const [stockQty, setStockQty] = useState<number>(null);

  const [selectedItems, setSelectedItems] = useState(
    modifiers?.modifiers?.map((m) => ({ id: m.id, name: m.name })) || []
  );

  const itemSettings = [
    { key: 'has_stock_count', label: 'Show stock count' },
    { key: 'isOpenItem', label: 'Custom price in POS' },
    { key: 'isDiscountable', label: 'Able to be discounted' },
  ];
  const [settingStates, setSettingStates] = useState<any>(
    itemSettings.reduce((acc, { key }) => ({ ...acc, [key]: false }), {})
  );
  const toggleSettingStates = (key: string) => {
    setSettingStates((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const [selectedModifiers, setSelectedModifiers] = useState(
    itemByIdData
      ? itemByIdData.rel_items_modifiers?.map((m) => m.modifiers.name)
      : []
  );
  const [selectedModifiersId, setSelectedModifiersId] = useState(
    itemByIdData
      ? itemByIdData.rel_items_modifiers?.map((m) => m.modifiers.id)
      : []
  );
  const [selectedKpNames, setSelectedKpNames] = useState([]);
  const [selectedKpNos, setSelectedKpNos] = useState([]);

  const modifiersList =
    modifiersData?.map((modifier) => ({
      value: modifier.id,
      label: modifier.name,
      // + (modifier.additional_pricing > 0
      //   ? ' +' +
      //     getSymbolFromCurrency(defaultCurrency) +
      //     Dinero({
      //       amount: modifier.additional_pricing,
      //       currency: defaultCurrency
      //     }).toFormat('0.00')
      //   : '')
      icon: null
    })) || [];

  const kpList =
    kpAssignsData?.reduce((acc, modifier) => {
      const existingItem = acc.find((item) => item.value === modifier.kpNo);
      if (existingItem) {
        existingItem.label = `${existingItem.label}, ${modifier.kpId + '(' + modifier.posId + ')'}`;
        return acc;
      }
      return [
        ...acc,
        {
          value: modifier.kpNo,
          label:
            'ID.' +
            modifier.kpNo +
            ' - ' +
            modifier.kpId +
            '(' +
            modifier.posId +
            ')',
          icon: null
        }
      ];
    }, []) || [];

  useEffect(() => {
    if (itemByIdData) {
      setPluNo(itemByIdData.plu_no);
      setName(itemByIdData.title_name);
      setDescription(itemByIdData.description);
      setCategory(itemByIdData.category_id);
      setCategoryIntId(itemByIdData.category_id_int);
      setImageUrl(itemByIdData.image_url);
      setBase64Image(itemByIdData.image_base64);
      setPriceValue(itemByIdData.price);
      setModifiers(itemByIdData.rel_items_modifiers);

      setSelectedItems(
        itemByIdData.rel_items_modifiers.map((m) => ({
          id: m.modifiers.id,
          name: m.modifiers.name
        }))
      );
      setSelectedModifiers(
        itemByIdData.rel_items_modifiers?.map((m) => m.modifiers.name) || []
      );
      setSelectedModifiersId(
        itemByIdData.rel_items_modifiers?.map((m) => m.modifiers.id) || []
      );
      setBoxColor(itemByIdData.box_color);
      setStockQty(itemByIdData.stock_qty);
      setSettingStates({
        has_stock_count: itemByIdData.has_stock_count,
        isOpenItem: itemByIdData.isOpenItem,
        isDiscountable: itemByIdData.isDiscountable
      });
    }
  }, [itemByIdData, itemByIdLoading]);

  const formatPrice = (amount: string) => {
    // const numberValue = Math.max(0, parseFloat(amount));
    // alert(amount);
    const dineroObject = Dinero({
      amount: parseFloat(amount) || 0,
      currency: defaultCurrency,
      precision: defaultCurrency === 'IDR' ? 0 : (currencyInfo?.digits ?? 2)
    }).toFormat(
      defaultCurrency === 'IDR'
        ? '0'
        : currencyInfo?.digits === 0
          ? '0'
          : `0.${'0'.repeat(currencyInfo?.digits ?? 2)}`
    );
    return dineroObject;
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/[^0-9]/g, '');
    const floatValue = parseFloat(input);
    setPriceValue(floatValue);
  };

  const existingModifierIds =
    itemByIdData?.rel_items_modifiers?.map((m) => m.modifiers.id) || [];
  const newModifiers = selectedModifiersId.filter(
    (id) => !existingModifierIds.includes(id)
  );
  const removedModifiers = existingModifierIds.filter(
    (id) => !selectedModifiersId.includes(id)
  );

  const supabase = createClient();
  const handleInsertItem = async () => {
    if (!name || !description || !priceValue || !category) {
      alert('Please fill in all fields');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('items')
        .insert([
          {
            plu_no: pluNo,
            title_name: name,
            description: description,
            price: Dinero({
              amount: parseInt((String(priceValue) || '0').replace(/\D/g, '')),
              currency: defaultCurrency,
              precision:
                defaultCurrency === 'IDR' ? 0 : (currencyInfo?.digits ?? 2)
            }).getAmount(),
            category_id: category,
            category_id_int: categoryIntId,
            image_url: imageUrl,
            image_base64: base64Image || null,
            enable_modifier_group: false,
            ...settingStates,
            stock_qty: stockQty,
            box_color: boxColor,
            kpList: selectedKpNos || []
          }
        ]);

      if (error) throw error;

      if (selectedModifiers.length > 0) {
        const { error: insertError } = await supabase
          .from('company_a.rel_items_modifiers')
          .insert(
            selectedModifiers.map((modifierId) => ({
              item_id: itemID,
              modifier_id: modifierId
            }))
          );

        if (insertError) console.error('Insert modifiers error:', insertError);
      }

      refreshItems();

      toast({
        title: 'Inserted successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
      clearState();
    } catch (error) {
      alert('Error inserting item:' + JSON.stringify(error));
    }
  };

  const handleUpdateItem = async () => {
    if (!name || !description || !priceValue || !category) {
      alert('Please fill in all fields');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('items')
        .update([
          {
            plu_no: pluNo,
            title_name: name,
            description: description,
            price: Dinero({
              amount: parseInt((String(priceValue) || '0').replace(/\D/g, '')),
              currency: defaultCurrency,
              precision:
                defaultCurrency === 'IDR' ? 0 : (currencyInfo?.digits ?? 2)
            }).getAmount(),
            category_id: category,
            category_id_int: categoryIntId,
            image_url: imageUrl,
            image_base64: base64Image || null,
            enable_modifier_group: false,
            ...settingStates,
            stock_qty: stockQty,
            box_color: boxColor,
            kpList: selectedKpNos || [],
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', itemID)
        .select();

      if (error) throw error;

      if (newModifiers.length > 0) {
        const { error: insertModError } = await supabase
          .schema(companySchemaData.company_schema)
          .from('rel_items_modifiers')
          .insert(
            newModifiers.map((modifierId) => ({
              item_id: itemID,
              modifier_id: modifierId
            }))
          );
        if (insertModError) console.error('Insert error:', insertModError);
      }

      if (removedModifiers.length > 0) {
        const { error: delModError } = await supabase
          .schema(companySchemaData.company_schema)
          .from('rel_items_modifiers')
          .delete()
          .eq('item_id', itemID)
          .in('modifier_id', removedModifiers);
        if (delModError) console.error('Delete error:', delModError);
      }

      const updateStocks = Object.entries(stockData).map(
        ([outletId, quantity]) => ({
          item_id: itemID,
          outlet_id: outletId, // or outletId if already number
          stock_qty: parseInt(quantity.toString())
        })
      );

      const { data: itemOutletStockData, error: itemOutletStockError } =
        await supabase
          .schema(companySchemaData.company_schema)
          .from('rel_item_stock')
          .upsert(updateStocks, { onConflict: 'item_id, outlet_id' });

      if (itemOutletStockError) {
        console.log(
          'Error updating item outlet stock: ' +
            JSON.stringify(itemOutletStockError)
        );
        console.log(JSON.stringify(updateStocks));
        console.log(JSON.stringify(stockData));
      }

      refreshItems();

      toast({
        title: 'Updated item successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
    } catch (error) {
      // alert('Error update item:' + JSON.stringify(error) + error);
      alert('Error update item');
    }
  };
  const handleUpdateItemModGroup = async (enableGroup: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('items')
        .update([
          {
            enable_modifier_group: enableGroup,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', itemID)
        .select();

      if (error) throw error;

      toast({
        title:
          'Switched to ' +
          (enableGroup ? 'Modifier Groups' : 'Unbundled Modifiers')
      });
    } catch (error) {
      alert('Error update item:' + JSON.stringify(error));
    }
  };

  const handleAddModifier = () => {
    setModifiers([...modifiers, { id: Date.now(), name: '', isNew: true }]);
  };

  const handleInputChange = (id, value) => {
    setModifiers((prevModifiers) =>
      prevModifiers.map((modifier) =>
        modifier.id === id ? { ...modifier, name: value } : modifier
      )
    );
  };

  const handleCancelModifier = (id) => {
    setModifiers((prevModifiers) =>
      prevModifiers.filter((modifier) => modifier.id !== id)
    );
  };

  const clearState = () => {
    setPluNo('');
    setName('');
    setDescription('');
    setPriceValue('');
    setCategory('');
    setCategoryIntId('');
    setImageUrl('');
    setBase64Image('');
    setModifiers([]);
    setSelectedItems([]);
    setSettingStates({
      has_stock_count: false,
      isOpenItem: false,
      isDiscountable: false,
    });
  };

  const [selected, setSelected] = useState('photos');
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');

  const handleSelect = (index, framework) => {
    setSelectedItems((prev) => {
      const exists = prev.find((item) => item.id === framework.id);
      if (exists) {
        return prev.filter((item) => item.id !== framework.id); // Remove if already selected
      }
      return [
        ...prev.slice(0, index),
        { id: framework.id, name: framework.name },
        ...prev.slice(index)
      ]; // Add at specific index
    });
  };
  const isSelected = (frameworkId) =>
    selectedItems.some((item) => item.id === frameworkId);

  const [openStates, setOpenStates] = useState(
    modifiersData?.reduce((acc, _, index) => {
      acc[index] = false;
      return acc;
    }, {}) || {}
  );
  const togglePopover = (index) => {
    setOpenStates((prevState) => ({
      ...prevState,
      [index]: !prevState[index]
    }));
  };

  const convertBlobToBase64 = async (blobUrl) => {
    if (!blobUrl) {
      return Promise.resolve(null);
    }
    try {
      const response = await fetch(blobUrl);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error converting blob URL to base64:', error);
      return null;
    }
  };

  const [stockData, setStockData] = useState({});
  useEffect(() => {
    if (itemStockData) {
      const mappedData: { [key: string]: number } = {};
      itemStockData.forEach((stock) => {
        if (stock.outlet_id) {
          mappedData[stock.outlet_id] = stock.stock_qty;
        }
      });
      setStockData(mappedData);
    } else {
      console.log('itemStockData: ' + itemStockError);
    }
  }, [itemStockData]);
  const handleStockChange = (outletId, qty) => {
    setStockData((prev) => ({
      ...prev,
      [outletId]: qty
    }));
  };

  return (
    <>
      <DashboardLayout user={props.user} userDetails={props.userDetails}>
        {itemByIdLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg font-medium">
              <div className=" text-zinc-500 dark:text-zinc-200 pb-4">
                {props.mode === 'edit'
                  ? 'Update item details'
                  : 'Please fill the form below to add a new item'}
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
                    PLU No./Code
                  </label>
                  <Input
                    placeholder="PLU0001"
                    onChange={(e) => setPluNo(e.target.value.toUpperCase())}
                    value={pluNo}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Item Name</label>
                  <Input
                    placeholder="Chicken Chop"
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
                    Item Description
                  </label>
                  <Input
                    placeholder="Included ..."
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
                  <label className="md:w-32 whitespace-normal">Category</label>
                  <Select
                    value={category}
                    onValueChange={(value) => {
                      setCategory(value);
                      setCategoryIntId(
                        categoryData?.find((cat) => cat.id === value)
                          ?.category_no || null
                      );
                    }}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryData?.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className={`flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4 ${settingStates.isOpenItem ? 'opacity-50' : ''}`}>
                  <label className="md:w-32 whitespace-normal">Price</label>
                  <Input
                    disabled={settingStates.isOpenItem}
                    placeholder="1"
                    value={formatPrice(priceValue)}
                    onChange={handlePriceChange}
                    startContent={getSymbolFromCurrency(defaultCurrency)}
                    type="text"
                    className="flex-1"
                  />
                </div>

                <hr className="text-gray-400 py-3 dark:text-neutral-500"></hr>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Image Url</label>
                  <Input
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    startContent={
                      <Link className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="py-3 flex items-center text-xs text-gray-400 uppercase before:flex-1 before:border-t before:border-gray-200 before:me-6 after:flex-1 after:border-t after:border-gray-200 after:ms-6 dark:text-neutral-500 dark:before:border-neutral-600 dark:after:border-neutral-600">
                  Or
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">
                    Upload Image
                  </label>
                  <div className="container px-1 max-w-5xl mx-auto flex-1">
                    {!base64Image ? (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setFileEnter(true);
                        }}
                        onDragLeave={(e) => {
                          setFileEnter(false);
                        }}
                        onDragEnd={(e) => {
                          e.preventDefault();
                          setFileEnter(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setFileEnter(false);
                          if (e.dataTransfer.items) {
                            [...e.dataTransfer.items].forEach((item, i) => {
                              if (item.kind === 'file') {
                                const file = item.getAsFile();
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    const base64String =
                                      reader.result as string;
                                    setBase64Image(base64String);
                                  };
                                  reader.readAsDataURL(file);
                                  // setBase64Image(blobUrl);
                                }
                                console.log(
                                  `items file[${i}].name = ${file?.name}`
                                );
                              }
                            });
                          } else {
                            [...e.dataTransfer.files].forEach((file, i) => {
                              console.log(`… file[${i}].name = ${file.name}`);
                            });
                          }
                        }}
                        className={`${
                          fileEnter ? 'border-4' : 'border-2'
                        } border-dashed text-gray-500 rounded-lg flex flex-col gap-1 p-6 items-center`}
                      >
                        <label
                          htmlFor="file"
                          className="flex justify-center items-center flex-col cursor-pointer"
                        >
                          <FileIcon className="w-10 h-10 text-gray-500" />
                          <span className="text-sm font-medium text-gray-500">
                            Drag and drop a file or click to browse
                          </span>
                          <span className="text-xs text-gray-500">
                            PDF, image, video, or audio
                          </span>
                        </label>

                        <input
                          id="file"
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            console.log(e.target.files);
                            let files = e.target.files;
                            if (files && files[0]) {
                              const reader = new FileReader();
                              reader.onload = () => {
                                const base64String = reader.result as string;
                                setBase64Image(base64String);
                              };
                              reader.readAsDataURL(files[0]);
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center relative">
                        <object
                          className="rounded-md w-full h-72 object-contain border-2"
                          data={base64Image}
                          type="image/png"
                        />
                        <button
                          onClick={() => setBase64Image('')}
                          className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>
              <div className="flex flex-col gap-4">
                <label className="whitespace-normal font-bold">
                  Modifiers/Add-on (for QR ordering)
                </label>
                <Tabs
                  defaultValue={
                    'modifiers'
                    // itemByIdData?.enable_modifier_group
                    //   ? 'modifier groups'
                    //   : 'modifiers'
                  }
                  // onValueChange={(value) =>
                  //   props.mode === 'edit' &&
                  //   handleUpdateItemModGroup(
                  //     value === 'modifier groups' ? true : false
                  //   )
                  // }
                  className="w-auto"
                >
                  <TabsList>
                    <TabsTrigger value="modifiers">Modifiers</TabsTrigger>
                    {/* <TabsTrigger value="modifier groups">
                      Modifier Groups
                    </TabsTrigger> */}
                  </TabsList>
                  <TabsContent
                    value="modifiers"
                    className="flex flex-col gap-2"
                  >
                    {!itemByIdLoading && (
                      <MultiSelect
                        options={modifiersList}
                        onValueChange={(values) => {
                          const selectedMods =
                            modifiersData
                              ?.filter((mod) => values.includes(mod.id))
                              ?.map((mod) => mod.name) || [];
                          setSelectedModifiers(selectedMods);
                          setSelectedModifiersId(values);
                        }}
                        defaultValue={
                          itemByIdData
                            ? itemByIdData.rel_items_modifiers?.map(
                                (m) => m.modifiers.id
                              )
                            : []
                        }
                        placeholder="Select modifiers..."
                        variant="inverted"
                        maxCount={5}
                      />
                    )}

                    {/* {modifiers?.map((modifier, index) => (<div>{modifier.modifiers.name}</div>))}
                    {selectedItems?.map((modifier, index) => (<div>{modifier.name}</div>))} */}
                    {/* {modifiers?.map((modifier, index) => (
                      <div
                        key={modifier.id}
                        className="flex flex-row items-start md:items-center gap-1 md:gap-4"
                      >
                        <label
                          className={`h-10 w-10 whitespace-normal relative rounded-lg border-2 flex items-center justify-center ${modifier.isNew ? 'bg-zinc-100 dark:bg-zinc-800' : 'border-zinc-200 dark:border-zinc-800'}`}
                        >
                          {index + 1}
                        </label>

                        <Popover
                          open={openStates[index]} // Open state specific to this popover
                          onOpenChange={() => togglePopover(index)}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={open}
                              className="w-[200px] justify-between"
                            >
                              {selectedItems[index]?.name ||
                                'Select framework...'}
                              <ChevronsUpDown className="opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[200px] p-0">
                            <Command>
                              <CommandInput placeholder="Search framework..." />
                              <CommandList>
                                <CommandEmpty>No framework found.</CommandEmpty>
                                <CommandGroup>
                                  {modifiersData?.map((framework) => (
                                    <CommandItem
                                      key={framework.id}
                                      value={framework.name}
                                      onSelect={() =>
                                        handleSelect(index, framework)
                                      }
                                    >
                                      {framework.name}
                                      <Check
                                        className={cn(
                                          'ml-auto',
                                          selectedItems[index]?.name ===
                                            framework.name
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
                        <div>{value}</div> */}

                    {/* <Input
                      disabled={modifier.isNew}
                      placeholder="Enter modifier name"
                      onChange={(e) =>
                        handleInputChange(modifier.modifiers.id, e.target.value)
                      }
                      value={modifier.modifiers.name}
                      startContent={
                        <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                      }
                      type="text"
                      className="flex-1"
                    /> */}
                    {/* {modifier.isNew && (
                      <button
                        onClick={() => handleCancelModifier(modifier.id)}
                        className="text-red-500 hover:text-red-600 rounded-lg bg-red-200 h-9 w-9 flex items-center justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )} */}

                    {/* <button
                          onClick={() => handleCancelModifier(modifier.id)}
                          className="text-red-500 hover:text-red-600 rounded-lg bg-red-200 h-9 w-9 flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))} */}
                  </TabsContent>
                  <TabsContent value="modifier groups">*Developing</TabsContent>
                </Tabs>
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>

              <div className="flex flex-col gap-4">
                <div className="whitespace-normal font-bold">Settings</div>
                <div className="grid grid-cols-2 grid-rows-3 grid-flow-col items-center gap-4 px-4 pb-4">
                  {itemSettings.map(({ key, label }) => (
                    <div
                      key={key}
                      className="grid grid-cols-2 items-center gap-4"
                    >
                      <Label htmlFor={key} className="text-right capitalize">
                        {label}
                      </Label>
                      <Switch
                        checked={settingStates[key]}
                        onCheckedChange={() => toggleSettingStates(key)}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-row gap-4 items-center">
                  <div className="md:w-32 whitespace-normal">
                    Box colors (Image)
                  </div>
                  <ColorPicker
                    onChange={(v) => {
                      setBoxColor(v);
                    }}
                    value={boxColor}
                  />
                </div>
              </div>

              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>

              <div className="flex flex-col gap-4">
                <div className="whitespace-normal font-bold">
                  {outletsData?.length === 0
                    ? 'Inventory'
                    : 'Inventory Across Outlets'}
                </div>

                {outletsData?.length === 0 && (
                  <div className="flex flex-row gap-4 items-center">
                    <div className="md:w-32 whitespace-normal text-sm">
                      Stock quantity
                    </div>
                    <Input
                      placeholder="Qty"
                      value={stockQty?.toString()}
                      onChange={(e) => setStockQty(Number(e.target.value))}
                      startContent={
                        <Package className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                      }
                      type="number"
                      className="flex-1"
                    />
                  </div>
                )}

                {outletsData && (
                  <div className="space-y-8">
                    <div className="">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {outletsData?.map((outlet) => {
                          const key = `${outlet.id}_${itemByIdData?.id}`;
                          return (
                            <div key={outlet.id} className="flex flex-col">
                              <label className="text-sm mb-1">
                                {outlet.name}
                              </label>
                              <Input
                                type="number"
                                placeholder="Qty"
                                value={stockData[outlet.id] || ''}
                                onChange={(e) =>
                                  handleStockChange(outlet.id, e.target.value)
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>

              <div className="flex flex-col gap-4">
                <div className="whitespace-normal font-bold">
                  Kitchen Printing Selection
                </div>

                {!kpAssignsLoading && (
                  <MultiSelect
                    options={kpList}
                    onValueChange={(values) => {
                      const selectedKps =
                        kpAssignsData
                          ?.filter((item) => values.includes(item.KpNo))
                          ?.map((kp) => kp.KpId) || [];
                      setSelectedKpNames(selectedKps);
                      setSelectedKpNos(values);
                    }}
                    defaultValue={itemByIdData ? itemByIdData.kpList || [] : []}
                    placeholder="Select KP..."
                    variant="inverted"
                    maxCount={10}
                  />
                )}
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
