import type { ReactNode } from 'react'
import Navbar from './Navbar/Navbar'

interface LayoutProps {
  sidebar: ReactNode
  children: ReactNode
  navbarRight?: ReactNode
  tabBar?: ReactNode
}

export default function Layout({ sidebar, children, navbarRight, tabBar }: LayoutProps) {
  return (
    <>
      <Navbar rightContent={navbarRight} />
      <div className='flex pt-[57px] min-h-screen bg-[#f8f3f0] dark:bg-slate-950'>
        {sidebar}
        <div className='flex-1 flex flex-col overflow-hidden'>
          {tabBar}
          <main className='flex-1 overflow-auto px-6 py-5'>
            {children}
          </main>
        </div>
      </div>
    </>
  )
}
