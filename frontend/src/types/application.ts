// union type
export type ApplicationStatus =
  | "Saved"
  | "Applied"
  | "Interview"
  | "Offer"
  | "Rejected";

export type Application = {
  id: number;
  company: string;
  jobTitle: string;
  status: ApplicationStatus;
  jobDescription: string | null;
  jobUrl: string | null;
  deadline: string | null;
  applicationDate: string | null;
  notes: string | null;
};

export type ApplicationInput = Omit<Application, "id">;