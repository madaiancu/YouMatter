import { useState } from 'react';
import { Search, Filter, X, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';

export interface Filters {
  searchTerm: string;
  status: string;
  severitate: string;
  tip: string;
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
}

interface Props {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

export function AdvancedFilters({ filters, onFiltersChange }: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const activeFiltersCount = [
    filters.status !== 'all',
    filters.severitate !== 'all',
    filters.tip !== 'all',
    filters.dateFrom,
    filters.dateTo,
  ].filter(Boolean).length;

  const clearFilters = () => {
    onFiltersChange({
      searchTerm: '',
      status: 'all',
      severitate: 'all',
      tip: 'all',
      dateFrom: undefined,
      dateTo: undefined,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Caută după ID sau clasă..."
            value={filters.searchTerm}
            onChange={(e) => onFiltersChange({ ...filters, searchTerm: e.target.value })}
            className="pl-9"
          />
        </div>

        <Select value={filters.status} onValueChange={(v) => onFiltersChange({ ...filters, status: v })}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toate</SelectItem>
            <SelectItem value="Nou">Nou</SelectItem>
            <SelectItem value="În progres">În progres</SelectItem>
            <SelectItem value="Rezolvat">Rezolvat</SelectItem>
            <SelectItem value="Escaladat">Escaladat</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.severitate} onValueChange={(v) => onFiltersChange({ ...filters, severitate: v })}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Severitate" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toate</SelectItem>
            <SelectItem value="Scăzută">Scăzută</SelectItem>
            <SelectItem value="Medie">Medie</SelectItem>
            <SelectItem value="Ridicată">Ridicată</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant={showAdvanced ? "secondary" : "outline"}
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="relative"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filtre avansate
          {activeFiltersCount > 0 && (
            <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center" variant="destructive">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>

        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="h-4 w-4 mr-1" />
            Șterge filtre
          </Button>
        )}
      </div>

      {showAdvanced && (
        <div className="p-4 rounded-lg border bg-muted/30 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tip bullying</label>
              <Select value={filters.tip} onValueChange={(v) => onFiltersChange({ ...filters, tip: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selectează tipul" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toate tipurile</SelectItem>
                  <SelectItem value="Verbal">Verbal</SelectItem>
                  <SelectItem value="Amenințare">Amenințare</SelectItem>
                  <SelectItem value="Discriminare">Discriminare</SelectItem>
                  <SelectItem value="Sexual">Sexual</SelectItem>
                  <SelectItem value="Cyber">Cyber</SelectItem>
                  <SelectItem value="Doxxing">Doxxing</SelectItem>
                  <SelectItem value="Șantaj">Șantaj</SelectItem>
                  <SelectItem value="Excludere socială">Excludere socială</SelectItem>
                  <SelectItem value="Mixt">Mixt</SelectItem>
                  <SelectItem value="Nedetectat">Nedetectat</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">De la data</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <Calendar className="mr-2 h-4 w-4" />
                    {filters.dateFrom ? format(filters.dateFrom, 'PPP', { locale: ro }) : 'Selectează data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={filters.dateFrom}
                    onSelect={(date) => onFiltersChange({ ...filters, dateFrom: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Până la data</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <Calendar className="mr-2 h-4 w-4" />
                    {filters.dateTo ? format(filters.dateTo, 'PPP', { locale: ro }) : 'Selectează data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={filters.dateTo}
                    onSelect={(date) => onFiltersChange({ ...filters, dateTo: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
