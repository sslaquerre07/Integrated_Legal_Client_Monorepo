import TextField, { type TextFieldProps } from "@mui/material/TextField";
import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

type Props<In extends FieldValues, Out> = Omit<
  TextFieldProps,
  "name" | "value" | "onChange" | "onBlur" | "error"
> & {
  name: FieldPath<In>;
  control: Control<In, unknown, Out>;
  rules?: object; // In-built validation.
  // Check https://react-hook-form.com/docs/usecontroller for specifics
};

// Text Field of a form
export function FormTextField<In extends FieldValues, Out>({
  name,
  control,
  rules,
  helperText,
  ...props
}: Props<In, Out>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({
        field: { ref, value, ...field },
        fieldState: { invalid, error },
      }) => (
        <TextField
          {...field}
          {...props}
          value={value ?? ""}
          inputRef={ref}
          error={invalid}
          helperText={error ? error.message : helperText}
        />
      )}
    />
  );
}
