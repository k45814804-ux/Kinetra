type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  return <p style={{ color: "var(--danger)", margin: 0 }}>{message}</p>;
}
