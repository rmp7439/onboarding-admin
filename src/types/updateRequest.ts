export interface UpdateDocumentMeta {
  id: string;
  type: string;
  slotId: string | null;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  fileExtension: string;
}

export interface UpdateRequestTargetEmployee {
  id: string;
  unit: string | null;
  joiningDate: string;
  status: string;
  employeeCode?: string | null;
}

export interface UpdateRequestDetail {
  id: string;
  employeeId: string;
  employeeCode: string;
  firstName: string;
  surname: string;
  fatherName: string;
  motherName: string | null;
  updateCategory: string;
  updateData: any;
  status: string;
  correctionRemark: string | null;
  rejectReason?: string | null;
  createdAt: string;
  updatedAt: string;
  Employee?: UpdateRequestTargetEmployee;
  UpdateDocument: UpdateDocumentMeta[];
}

export interface UpdateRequestListItem {
  id: string;
  employeeId: string;
  employeeCode: string;
  firstName: string;
  surname: string;
  fatherName: string;
  motherName: string | null;
  updateCategory: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  Employee?: UpdateRequestTargetEmployee;
}

export interface UpdateRequestListResponse {
  total: number;
  pages: number;
  currentPage: number;
  requests: UpdateRequestListItem[];
}