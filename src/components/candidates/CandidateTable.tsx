import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { type ICandidate, type CandidateStatus } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  Eye,
  MoreVertical,
  Phone,
  Mail,
  FileText,
  Calendar,
  UserX,
} from 'lucide-react';

interface CandidateTableProps {
  candidates: ICandidate[];
  selectedRows: string[];
  onSelectRows: (ids: string[]) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: CandidateStatus) => void;
  onScheduleInterview?: (id: string) => void;
}

const CandidateTable = ({ 
  candidates, 
  selectedRows, 
  onSelectRows, 
  onDelete,
  onStatusChange,
  onScheduleInterview,
}: CandidateTableProps) => {
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      onSelectRows(candidates.map((c) => c._id));
    } else {
      onSelectRows([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      onSelectRows([...selectedRows, id]);
    } else {
      onSelectRows(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  const getStatusOptions = (currentStatus: CandidateStatus): CandidateStatus[] => {
    const statusMap: Record<CandidateStatus, CandidateStatus[]> = {
      'applied': ['scheduled_first', 'rejected'],
      'scheduled_first': ['passed_first', 'rejected_first'],
      'passed_first': ['scheduled_second', 'rejected'],
      'scheduled_second': ['passed_second', 'rejected'],
      'passed_second': ['hired', 'rejected'],
      'hired': [],
      'rejected': [],
      'rejected_first': [],
    };
    return statusMap[currentStatus] || [];
  };

  const getStatusColor = (status: CandidateStatus): string => {
    const colors: Record<CandidateStatus, string> = {
      'applied': 'bg-blue-100 text-blue-800 hover:bg-blue-100',
      'scheduled_first': 'bg-purple-100 text-purple-800 hover:bg-purple-100',
      'passed_first': 'bg-green-100 text-green-800 hover:bg-green-100',
      'rejected_first': 'bg-red-100 text-red-800 hover:bg-red-100',
      'scheduled_second': 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100',
      'passed_second': 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
      'hired': 'bg-teal-100 text-teal-800 hover:bg-teal-100',
      'rejected': 'bg-rose-100 text-rose-800 hover:bg-rose-100',
    };
    return colors[status];
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={selectAll}
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Experience</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applied Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {candidates.map((candidate) => (
            <TableRow key={candidate._id}>
              <TableCell>
                <Checkbox
                  checked={selectedRows.includes(candidate._id)}
                  onCheckedChange={(checked) =>
                    handleSelectRow(candidate._id, checked as boolean)
                  }
                />
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <Link
                    to={`/candidates/${candidate._id}`}
                    className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    {candidate.name}
                  </Link>
                  <span className="text-sm text-gray-500">{candidate.email}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-gray-400" />
                    <span className="text-sm">{candidate.phone}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Mail className="h-3 w-3 text-gray-400" />
                    <span className="text-sm truncate max-w-[200px]">
                      {candidate.email}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium">
                    {candidate.yearsOfExperience} years
                  </span>
                  <Badge variant="outline" className="w-fit">
                    Age: {candidate.age}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(candidate.status)}>
                  {candidate.status.replace(/_/g, ' ')}
                </Badge>
              </TableCell>
              <TableCell>
                {format(new Date(candidate.createdAt), 'MMM dd, yyyy')}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link to={`/candidates/${candidate._id}`}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Link>
                    </DropdownMenuItem>
                    
                    {onScheduleInterview && (
                      <DropdownMenuItem
                        onClick={() => onScheduleInterview(candidate._id)}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Interview
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuItem>
                      <FileText className="h-4 w-4 mr-2" />
                      View Resume
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    {/* Status Change Options */}
                    {onStatusChange && (
                      <>
                        <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                        {getStatusOptions(candidate.status).map((status) => (
                          <DropdownMenuItem
                            key={status}
                            onClick={() => onStatusChange(candidate._id, status)}
                            className="flex items-center justify-between"
                          >
                            <span>{status.replace(/_/g, ' ')}</span>
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                      </>
                    )}
                    
                    {/* Delete Option */}
                    {onDelete && (
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => onDelete(candidate._id)}
                      >
                        <UserX className="h-4 w-4 mr-2" />
                        Delete Candidate
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default CandidateTable;
