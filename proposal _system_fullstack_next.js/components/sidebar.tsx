import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

function AppSidebar() {
  return (
    <Sidebar className="w-64 bg-white border-r border-gray-200 ">
      <SidebarHeader className="p-4 bg-[#0b1739]">
  <div className="flex flex-col items-center justify-center gap-2">
    
   <img
  src="https://api.dicebear.com/7.x/shapes/svg?seed=ynex&backgroundColor=transparent"
  alt="logo"
  className="w-12 h-10"
/>

    <span className="text-white font-semibold text-lg tracking-wide">
      ynex
    </span>
  </div>
</SidebarHeader>
<SidebarSeparator />
      <SidebarContent className="  bg-[#0b1739] p-4 ">
        <SidebarGroup className=" space-y-7">
            <Button
                variant="outline"
                className="w-full justify-start font-medium my-9"
              >  <Link
                  href="/dashboard/users"
                  className="w-full cursor-pointer px-2 py-1 rounded "
                >
                  Users
                </Link>
              
              </Button>
               <Button
                variant="outline"
                className="w-full justify-start font-medium  py-2 "
              > 
                <Link
                  href="/dashboard/formbuilder"
                  className="w-full cursor-pointer px-2 py-1 rounded "
                >
                 FormBuilder
                </Link>
              
              </Button>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 bg-[#0b1739]" />
    </Sidebar>
  );
}

export default AppSidebar;