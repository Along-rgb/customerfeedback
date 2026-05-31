import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
export default function SettingsMenuPage() {
  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
          <h1>ການຕັ້ງຄ່າ</h1>
          <p className="mb-4">ເລືອກສ່ວນທີ່ຕ້ອງການຈັດການ</p>

          <section className="grid">
            {[
              { icon: 'pi pi-user-plus', title: 'ຈັດການຜູ້ໃຊ້ງານ', desc: 'ສ້າງ ແລະ ຈັດການຜູ້ໃຊ້ງານ', href: '/settings/users' },
              { icon: 'pi pi-file-edit', title: 'ແບບສອບຖາມທັງໝົດ', desc: 'ຈັດການແບບຟອມສອບຖາມ', href: '/settings/surveys' },
              { icon: 'pi pi-users', title: 'ປະເພດລູກຄ້າ', desc: 'ຈັດການປະເພດລູກຄ້າ ແລະ ລະຫັດ', href: '/settings/customer-types' },
              { icon: 'pi pi-home', title: 'ສ້າງບ້ານໃໝ່', desc: 'ຈັດການຂໍ້ມູນບ້ານ ແລະ ທີ່ຕັ້ງ', href: '/settings/village' },
            ].map((item) => (
              <div key={item.href} className="col-12 md:col-4">
                <Link href={item.href} style={{ textDecoration: 'none' }}>
                  <div className="card-surface h-full flex flex-column align-items-center text-center gap-2 p-4" style={{ cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}>
                    <i className={`pi ${item.icon}`} style={{ fontSize: '2.5rem', color: 'var(--color-primary)' }} />
                    <h3 style={{ marginTop: '0.5rem', marginBottom: 0, color: '#1f2937' }}>{item.title}</h3>
                    <p style={{ color: 'var(--color-muted)', margin: 0 }}>{item.desc}</p>
                  </div>
                </Link>
              </div>
            ))}
          </section>
      </main>
    </DashboardLayout>
  );
}
