/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { LoaderCircle, ChevronsUpDown, Check, Download, BookDown, FileDown } from "lucide-react";
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from '@heroui/react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { getTransactionsQueriesSWR } from '@/supabase/queries/transactionsQueriesSWR';
import { getOutletsQueriesSWR } from '@/supabase/queries/outletsQueriesSWR';
import moment from 'moment';
import { DateRangePicker } from '@/components/ui/date-range-picker';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

interface DailySummary {
  date: string;
  covers: number;
  itemSales: number;
  disc: number;
  tax: number;
  sc: number;
  netSales: number;
  payments: { [method: string]: number };
  collected: number;
}

export default function DailySalesReport(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [openOutlet, setOpenOutlet] = useState(false);
  const [openHeaders, setOpenHeaders] = useState(false);

  const [outletId, setOutletId] = useState(localStorage.getItem('selectedOutletId') || null);
  const [dateRangeInput, setDateRangeInput] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 2)),
    to: new Date(),
  });
  const [appliedDateRange, setAppliedDateRange] = useState(dateRangeInput);

  const { companySchemaData } = getCompanySchemaQueriesSWR(companyID);
  const { transactionsData, loading: transactionsLoading } = getTransactionsQueriesSWR(
    companySchemaData?.company_schema,
    outletId,
    appliedDateRange
  );
  const { outletsData } = getOutletsQueriesSWR(companySchemaData?.company_schema);

  const [reportData, setReportData] = useState<DailySummary[]>([]);
  const [totals, setTotals] = useState<DailySummary | null>(null);
  const [availablePayments, setAvailablePayments] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    'date', 'covers', 'itemSales', 'disc', 'tax', 'sc', 'netSales'
  ]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  useEffect(() => {
    setAppliedDateRange(dateRangeInput);
  }, [dateRangeInput]);

  const exportToCSV = () => {
    if (!reportData || reportData.length === 0) return;

    const headers = [...selectedColumns, ...selectedPayments, 'Collected'];
    const title = "DAILY SALES REPORT";
    const selectedOutletName =
      outletId && outletsData
        ? outletsData.find((o) => o.id === outletId)?.name || "ALL OUTLETS"
        : "ALL OUTLETS";
    const formattedRange = `${moment(appliedDateRange.from).format("DD MMM YYYY")} - ${moment(
      appliedDateRange.to
    ).format("DD MMM YYYY")}`;
    

    const currencyCols = ["itemSales", "disc", "tax", "sc", "netSales", ...selectedPayments, "Collected"];

    // Header metadata section (for readability)
    const metaSection = [
      [title],
      [`Outlet: ${selectedOutletName}`],
      [`Date Range: ${formattedRange}`],
      [""], // blank row for spacing
    ];

    // Table data rows
    const rows = reportData.map(row => {
      const rowData: any[] = [];
      selectedColumns.forEach(col => {
        const val = row[col];
        rowData.push(
          currencyCols.includes(col)
            ? `RM ${Number(val).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`
            : val
        );
      });

      selectedPayments.forEach(method => {
        const val = row.payments?.[method] || 0;
        rowData.push(`RM ${Number(val).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`);
      });

      rowData.push(`RM ${row.collected.toLocaleString("en-MY", { minimumFractionDigits: 2 })}`);
      return rowData;
    });

    // Add total row
    if (totals) {
      const totalRow: any[] = [];
      selectedColumns.forEach(col => {
        const val = totals[col];
        totalRow.push(
          col === "date"
            ? "TOTAL"
            : currencyCols.includes(col)
              ? `RM ${Number(val).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`
              : val
        );
      });

      selectedPayments.forEach(method => {
        const val = totals.payments?.[method] || 0;
        totalRow.push(`RM ${Number(val).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`);
      });

      totalRow.push(`RM ${totals.collected.toLocaleString("en-MY", { minimumFractionDigits: 2 })}`);
      rows.push(totalRow);
    }

    // 🔠 Uppercase headers
    const uppercaseHeaders = headers.map((h) => h.toUpperCase());

    // Combine metadata + table data
    const csv = Papa.unparse({
      fields: uppercaseHeaders,
      data: rows,
    });

    const fullCSV = Papa.unparse(metaSection) + "\n" + csv;

    // Encode with BOM to preserve UTF-8 in Excel
    const blob = new Blob(["\uFEFF" + fullCSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Daily_Sales_Report_${formattedRange.replace(/\s/g, "_")}.csv`);
    link.click();
  };

  const exportToPDF = async () => {
    if (!reportData?.length) return;
  
    const headers = [...selectedColumns, ...selectedPayments, "collected"];
    const title = "DAILY SALES REPORT";
  
    const selectedOutletName =
      outletId && outletsData
        ? outletsData.find((o) => o.id === outletId)?.name || "ALL OUTLETS"
        : "ALL OUTLETS";
  
    const formattedRange = `${moment(appliedDateRange.from).format("DD MMM YYYY")} - ${moment(
      appliedDateRange.to
    ).format("DD MMM YYYY")}`;
  
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a3" });
  
    const logoPath = "/logo_svg/Finger_Black.png";
  
    const logoBase64 = await fetch(logoPath)
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          })
      )
      .catch((e) => {
        console.warn("Logo fetch failed:", e);
        return null;
      });
  
    // 🔹 Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text(title, 40, 50);
  
    doc.setFont("times", "italic");
    doc.setFontSize(12);
    doc.text(`Outlet: ${selectedOutletName}`, 40, 75);
    doc.text(`Date Range: ${formattedRange}`, 40, 90);
  
    doc.setDrawColor(180);
    doc.setLineWidth(0.5);
    doc.line(40, 100, doc.internal.pageSize.getWidth() - 40, 100);
  
    // ✅ Add logo safely
    if (logoBase64?.startsWith("data:image")) {
      const logoWidth = 120;
      const logoHeight = 45;
      const pageWidth = doc.internal.pageSize.getWidth();
  
      doc.addImage(
        logoBase64,
        "PNG",
        pageWidth - logoWidth - 40,
        25,
        logoWidth,
        logoHeight
      );
    } else {
      console.warn("⚠️ Logo not valid or not found:", logoBase64);
    }
  
    const currencyCols = ["itemSales", "disc", "tax", "sc", "netSales", ...selectedPayments, "collected"];
  
    const rows = reportData.map((row) => {
      const obj = {};
      headers.forEach((h) => {
        const val =
          h.toLowerCase() === "collected"
            ? row.collected
            : row[h] ?? row.payments?.[h] ?? 0;
        obj[h] = currencyCols.includes(h)
          ? `RM ${Number(val).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`
          : val;
      });
      return obj;
    });
  
    if (totals) {
      const totalRow = {};
      headers.forEach((h) => {
        const val = totals[h] ?? totals.payments?.[h] ?? 0;
        totalRow[h] = currencyCols.includes(h)
          ? `RM ${Number(val).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`
          : h === "date"
            ? "TOTAL"
            : val;
      });
      rows.push(totalRow);
    }
  
    autoTable(doc, {
      startY: 120,
      head: [headers.map((h) => h.toUpperCase())],
      body: rows.map((r) => headers.map((h) => r[h] ?? "")),
      theme: "grid",
      tableWidth: "auto",
      styles: { fontSize: 10, cellPadding: 6, font: "helvetica" },
      headStyles: {
        fillColor: [33, 37, 41],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: "bold",
        halign: "center",
      },
      bodyStyles: {
        textColor: [50, 50, 50],
      },
      columnStyles: headers.reduce((acc, h) => {
        acc[h] = { halign: currencyCols.includes(h) ? "right" : "left" };
        return acc;
      }, {}),
      didDrawCell: (data) => {
        const isLastRow = data.row.index === rows.length - 1;
        if (isLastRow) {
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.textColor = [0, 0, 0];
          data.cell.styles.fillColor = [230, 230, 230];
        }
      },
      didDrawPage: (data) => {
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9);
        doc.text(
          `Page ${data.pageNumber} of ${pageCount}`,
          doc.internal.pageSize.getWidth() - 80,
          doc.internal.pageSize.getHeight() - 20
        );
      },
    });
  
    doc.save(`Daily_Sales_Report_${formattedRange.replace(/\s/g, "_")}.pdf`);
  };
  
  const reportColumnSets: Record<string, { label: string; align: 'left' | 'right' }> = {
    date: { label: 'Date', align: 'left' },
    covers: { label: 'Covers', align: 'right' },
    itemSales: { label: 'Item Sales', align: 'right' },
    disc: { label: 'Discount', align: 'right' },
    tax: { label: 'Tax', align: 'right' },
    sc: { label: 'Service Charge', align: 'right' },
    netSales: { label: 'Net Sales', align: 'right' },
  };

  const formatNumber = (value: number) =>
    value == null ? '' : new Intl.NumberFormat('en-MY', { minimumFractionDigits: 0 }).format(value);
  const formatCurrency = (value: number) =>
    value == null ? '' : new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR', minimumFractionDigits: 2 }).format(value);

  // Extract available payments as soon as transactionsData is available
  useEffect(() => {
    if (!transactionsData || transactionsData.length === 0) {
      setAvailablePayments([]);
      return;
    }

    const allPayments = new Set<string>();

    transactionsData.forEach((txn: any) => {
      if (txn.status?.toLowerCase() !== "paid") return;

      if (txn.payment_details?.length > 0) {
        txn.payment_details.forEach((payStr: string) => {
          try {
            const payObj = JSON.parse(payStr);
            const method = payObj.payMethodName || "Unknown";
            allPayments.add(method);
          } catch { }
        });
      }
    });

    const paymentsList = [...allPayments];
    setAvailablePayments(paymentsList);

    // Optionally select all by default if nothing is selected yet
    if (selectedPayments.length === 0) setSelectedPayments(paymentsList);
  }, [transactionsData]);


  const generateReport = () => {
    if (!transactionsData || transactionsData.length === 0) {
      setReportData([]);
      setTotals(null);
      setAvailablePayments([]);
      return;
    }

    const grouped: Record<string, DailySummary> = {};
    const allPayments = new Set<string>();

    transactionsData.forEach((txn: any) => {
      if (txn.status?.toLowerCase() !== "paid") return;

      const dateKey = moment(txn.created_at).format("YYYY-MM-DD");
      if (!grouped[dateKey]) {
        grouped[dateKey] = {
          date: dateKey,
          covers: 0,
          itemSales: 0,
          disc: 0,
          tax: 0,
          sc: 0,
          netSales: 0,
          payments: {},
          collected: 0,
        };
      }

      grouped[dateKey].covers += txn.pax || 0;
      grouped[dateKey].itemSales += txn.subtotal_amount || 0;
      grouped[dateKey].disc += txn.billDiscAmount || 0;

      if (txn.tax_amount_details?.length > 0) {
        txn.tax_amount_details.forEach((taxStr: string) => {
          try {
            const taxObj = JSON.parse(taxStr);
            if (taxObj.titleName?.toLowerCase()?.includes("service")) {
              grouped[dateKey].sc += taxObj.amount || 0;
            } else {
              grouped[dateKey].tax += taxObj.amount || 0;
            }
          } catch { }
        });
      }

      grouped[dateKey].netSales += txn.grand_total_amount || 0;

      if (txn.payment_details?.length > 0) {
        txn.payment_details.forEach((payStr: string) => {
          try {
            const payObj = JSON.parse(payStr);
            const method = payObj.payMethodName || "Unknown";
            const amount = payObj.payAmt || 0;

            allPayments.add(method);
            grouped[dateKey].payments[method] = (grouped[dateKey].payments[method] || 0) + amount;
            grouped[dateKey].collected += amount;
          } catch { }
        });
      }
    });

    const report = Object.values(grouped).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const totalRow: DailySummary = {
      date: "TOTAL",
      covers: 0,
      itemSales: 0,
      disc: 0,
      tax: 0,
      sc: 0,
      netSales: 0,
      payments: {},
      collected: 0,
    };

    allPayments.forEach((p) => (totalRow.payments[p] = 0));

    report.forEach((r) => {
      totalRow.covers += r.covers;
      totalRow.itemSales += r.itemSales;
      totalRow.disc += r.disc;
      totalRow.tax += r.tax;
      totalRow.sc += r.sc;
      totalRow.netSales += r.netSales;
      allPayments.forEach((p) => {
        totalRow.payments[p] += r.payments[p] || 0;
      });
      totalRow.collected += r.collected;
    });

    setReportData(report);
    setTotals(totalRow);
    const paymentsList = [...allPayments];
    setAvailablePayments(paymentsList);
    if (selectedPayments.length === 0) setSelectedPayments(paymentsList);
  };

  return (
    <DashboardLayout
      user={props.user}
      userDetails={props.userDetails}
      title="Daily Sales Report"
      description="Summary of daily sales and payment breakdown"
    >
      <div className="h-full w-full">
        {/* Filters */}
        <div className="my-5 w-full rounded-lg">
          <div className="font-medium text-zinc-500 dark:text-zinc-200 pb-4">
            Please select outlet and date range.
          </div>

          <div className="flex flex-col md:flex-row flex-wrap gap-4">
            {/* Outlet Selector */}
            <Popover open={openOutlet} onOpenChange={setOpenOutlet}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[200px] justify-between">
                  {outletId
                    ? outletsData?.find((outlet) => outlet.id === outletId)?.name
                    : 'All Outlets'}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px] p-0">
                <Command>
                  <CommandInput placeholder="Search outlet..." className="h-9" />
                  <CommandList>
                    <CommandEmpty>No outlet found.</CommandEmpty>
                    <CommandGroup>
                      <CommandItem
                        key="all"
                        onSelect={() => {
                          setOutletId(null);
                          localStorage.removeItem('selectedOutletId');
                          setOpenOutlet(false);
                        }}
                      >
                        All Outlets
                        <Check className={cn('ml-auto', !outletId ? 'opacity-100' : 'opacity-0')} />
                      </CommandItem>

                      {outletsData?.map((outlet) => (
                        <CommandItem
                          key={outlet.id}
                          onSelect={() => {
                            setOutletId(outlet.id);
                            localStorage.setItem('selectedOutletId', outlet.id);
                            setOpenOutlet(false);
                          }}
                        >
                          {outlet.name}
                          <Check className={cn('ml-auto', outletId === outlet.id ? 'opacity-100' : 'opacity-0')} />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            {/* Date Picker */}
            <DateRangePicker
              value={dateRangeInput}
              onUpdate={(values) => setDateRangeInput(values.range)}
              align="center"
              locale="en-GB"
              showCompare={false}
            />

            {/* Multi-select Columns Dropdown */}
            <Popover open={openHeaders} onOpenChange={setOpenHeaders}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[350px] justify-between">
                  Selected Headers ({selectedColumns.length + selectedPayments.length})
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[250px] p-0">
                <Command>
                  <CommandInput placeholder="Search columns or payments..." className="h-9" />
                  <CommandList>
                    <CommandEmpty>No items found.</CommandEmpty>

                    <CommandGroup heading="Report Columns">
                      {Object.keys(reportColumnSets).map((key) => (
                        <CommandItem
                          key={key}
                          onSelect={() => {
                            if (selectedColumns.includes(key)) {
                              setSelectedColumns(selectedColumns.filter(c => c !== key));
                            } else {
                              setSelectedColumns([...selectedColumns, key]);
                            }
                          }}
                        >
                          {reportColumnSets[key].label}
                          <Check className={cn('ml-auto', selectedColumns.includes(key) ? 'opacity-100' : 'opacity-0')} />
                        </CommandItem>
                      ))}
                    </CommandGroup>

                    {availablePayments.length > 0 && (
                      <CommandGroup heading="Payment Methods">
                        {availablePayments.map((method) => (
                          <CommandItem
                            key={method}
                            onSelect={() => {
                              if (selectedPayments.includes(method)) {
                                setSelectedPayments(selectedPayments.filter(m => m !== method));
                              } else {
                                setSelectedPayments([...selectedPayments, method]);
                              }
                            }}
                          >
                            {method}
                            <Check className={cn('ml-auto', selectedPayments.includes(method) ? 'opacity-100' : 'opacity-0')} />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            <Button onClick={generateReport}>Generate Report</Button>
          </div>
          <div className="flex py-4 gap-2">
            <Button className="h-8" disabled={reportData.length === 0} onClick={exportToCSV}>Export CSV <BookDown className="w-7 h-7" /></Button>
            <Button className="h-8" disabled={reportData.length === 0} onClick={exportToPDF}>Export PDF <FileDown className="w-7 h-7" /></Button>
          </div>
        </div>

        {/* Table */}
        {transactionsLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          reportData.length > 0 && (
            <Table aria-label="Daily Sales Report">
              <TableHeader>
                {selectedColumns.map((colKey) => (
                  <TableColumn
                    key={colKey}
                    className={reportColumnSets[colKey].align === 'right' ? 'text-right' : 'text-left'}
                  >
                    {reportColumnSets[colKey].label}
                  </TableColumn>
                ))}

                {selectedPayments.map((method) => (
                  <TableColumn key={method} className="text-right uppercase">
                    {method}
                  </TableColumn>
                ))}

                <TableColumn className="text-right font-semibold">Collected</TableColumn>
              </TableHeader>

              <TableBody>
                {reportData.map((row) => (
                  <TableRow key={row.date}>
                    {selectedColumns.map((colKey) => (
                      <TableCell
                        key={colKey}
                        className={reportColumnSets[colKey].align === 'right' ? 'text-right' : 'text-left'}
                      >
                        {['itemSales', 'disc', 'tax', 'sc', 'netSales'].includes(colKey)
                          ? formatCurrency(row[colKey])
                          : colKey === 'covers'
                            ? formatNumber(row[colKey])
                            : row[colKey]}
                      </TableCell>
                    ))}

                    {selectedPayments.map((method) => (
                      <TableCell key={method} className="text-right">
                        {formatCurrency(row.payments[method] || 0)}
                      </TableCell>
                    ))}

                    <TableCell className="text-right font-semibold">{formatCurrency(row.collected)}</TableCell>
                  </TableRow>
                ))}

                {totals && (
                  <TableRow key="totals">
                    {selectedColumns.map((colKey) => (
                      <TableCell
                        key={colKey}
                        className={cn(reportColumnSets[colKey].align === 'right' ? 'text-right font-semibold' : 'text-left font-semibold')}
                      >
                        {['itemSales', 'disc', 'tax', 'sc', 'netSales'].includes(colKey)
                          ? formatCurrency(totals[colKey])
                          : colKey === 'covers'
                            ? formatNumber(totals[colKey])
                            : totals[colKey]}
                      </TableCell>
                    ))}

                    {selectedPayments.map((method) => (
                      <TableCell key={method} className="text-right font-semibold">
                        {formatCurrency(totals.payments[method] || 0)}
                      </TableCell>
                    ))}

                    <TableCell className="text-right font-semibold">{formatCurrency(totals.collected)}</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )
        )}
      </div>
    </DashboardLayout>
  );
}
