import { AppShell } from "./AppShell";
import { useAppController } from "./useAppController";
import { LoginPage } from "../features/auth/LoginPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { EmployeesPage } from "../features/employees/EmployeesPage";
import { OnboardingTour } from "../features/onboarding/OnboardingTour";
import { AppearanceSettings } from "../features/settings/AppearanceSettings";
import { WorkingModule } from "../features/records/WorkingModule";
import { PageHeader } from "../components/ui/PageHeader";

export default function App() {
  const app = useAppController();

  if (!app.user) {
    return <LoginPage notice={app.authNotice} onLogin={app.signIn} />;
  }

  const content =
    app.page === "Dashboard" ? (
      <DashboardPage />
    ) : app.page === "Employees" ? (
      <EmployeesPage />
    ) : app.page === "Settings" ? (
      <>
        <PageHeader
          title="Settings"
          subtitle="Personalize your PeopleHub workspace"
        />
        <AppearanceSettings
          dark={app.dark}
          primaryColor={app.primaryColor}
          error={app.themeError}
          onToggleDark={app.toggleDark}
          onColorChange={app.setPrimaryColor}
        />
      </>
    ) : (
      <WorkingModule
        title={app.page}
        subtitle={`Manage ${app.page.toLowerCase().replace(/ & /g, " and ")}`}
      />
    );

  return (
    <>
      <AppShell
        user={app.user}
        page={app.page}
        dark={app.dark}
        onNavigate={app.setPage}
        onToggleDark={app.toggleDark}
        onSignOut={app.signOut}
      >
        {app.tourError && <div className="alert error">{app.tourError}</div>}
        {content}
      </AppShell>
      {app.tourOpen && (
        <OnboardingTour onSkip={app.skipTour} onComplete={app.completeTour} />
      )}
    </>
  );
}
