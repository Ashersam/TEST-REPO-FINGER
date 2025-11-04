import { useState } from "react";
import { Button } from "@/components/ui/button";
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
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function DateRangePresetSelector({
  selectedRange,
  setSelectedRange,
  setDateRange, // 👈 also receive dateRange updater
}) {
  const [open, setOpen] = useState(false);

  const presets = [
    { label: "Today's Sales", value: "today" },
    { label: "Yesterday's Sales", value: "yesterday" },
    { label: "Last 7 Days Sales", value: "last7" },
    { label: "Last 30 Days Sales", value: "last30" },
  ];

  const selectedPreset = presets.find((p) => p.value === selectedRange);

  // Helper to calculate date range for each preset
  const calculateRange = (presetValue) => {
    const now = new Date();
    const start = new Date();
    let from, to;

    switch (presetValue) {
      case "today":
        from = new Date(now.setHours(0, 0, 0, 0));
        to = new Date();
        break;
      case "yesterday":
        from = new Date(now.setDate(now.getDate() - 1));
        from.setHours(0, 0, 0, 0);
        to = new Date(from);
        to.setHours(23, 59, 59, 999);
        break;
      case "last7":
        from = new Date(now.setDate(now.getDate() - 6));
        from.setHours(0, 0, 0, 0);
        to = new Date();
        break;
      case "last30":
        from = new Date(now.setDate(now.getDate() - 29));
        from.setHours(0, 0, 0, 0);
        to = new Date();
        break;
      default:
        from = new Date();
        to = new Date();
    }

    return { from, to };
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full md:w-[200px] justify-between"
        >
          {selectedPreset ? selectedPreset.label : "Select range..."}
          <ChevronsUpDown className="opacity-50 h-4 w-4" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[200px] p-0">
        <Command>
          <CommandInput placeholder="Search range..." className="h-9" />
          <CommandList>
            <CommandEmpty>No range found.</CommandEmpty>
            <CommandGroup>
              {presets.map((preset) => (
                <CommandItem
                  key={preset.value}
                  value={preset.label}
                  onSelect={() => {
                    setSelectedRange(preset.value);
                    const range = calculateRange(preset.value);
                    setDateRange(range); // ✅ update dateRange instantly
                    setOpen(false);
                  }}
                >
                  {preset.label}
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      selectedRange === preset.value
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
