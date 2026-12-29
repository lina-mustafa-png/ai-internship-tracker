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
};