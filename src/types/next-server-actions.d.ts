// Next.js Server Actions can return non-void values when used as form actions,
// but React's type definition only allows void | Promise<void>.
// This augmentation aligns the types with what Next.js actually supports.
declare module "react" {
  interface FormHTMLAttributes<T> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    action?: string | ((formData: FormData) => void | Promise<any>) | undefined
  }
}

export {}
