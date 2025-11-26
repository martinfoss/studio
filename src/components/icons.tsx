import { BookHeart, Menu, type LucideProps } from "lucide-react"

export const Icons = {
  logo: (props: LucideProps) => (
    <BookHeart {...props} />
  ),
  menu: (props: LucideProps) => (
    <Menu {...props} />
  )
};
