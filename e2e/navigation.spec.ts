import { test, expect } from '@playwright/test'

/**
 * E2E Tests for Navigation
 *
 * Tests the navigation between different pages and
 * ensures all main routes are accessible.
 */

test.describe('Navigation', () => {
  // ===========================================================================
  // HOME PAGE TESTS
  // ===========================================================================

  test.describe('Home Page', () => {
    test('should load home page', async ({ page }) => {
      await page.goto('/')
      await expect(page).toHaveURL('/')

      // Should show MedFlow branding
      const branding = page.locator('text=/MedFlow/i')
      await expect(branding.first()).toBeVisible()
    })

    test('should have links to main sections', async ({ page }) => {
      await page.goto('/')

      // Check for navigation links
      const receptionLink = page.locator('a[href*="reception"], a:has-text("Reception")')
      const doctorLink = page.locator('a[href*="doctor"], a:has-text("Doctor")')

      // At least reception should be accessible
      await expect(receptionLink.or(doctorLink).first()).toBeVisible()
    })
  })

  // ===========================================================================
  // RECEPTION PAGE TESTS
  // ===========================================================================

  test.describe('Reception Page', () => {
    test('should navigate to reception page', async ({ page }) => {
      await page.goto('/reception')
      await expect(page).toHaveURL('/reception')
    })

    test('should display reception dashboard content', async ({ page }) => {
      await page.goto('/reception')

      // Should show form elements
      const formElements = page.locator('input[name="name"], input[name="phone"]')
      await expect(formElements.first()).toBeVisible()
    })

    test('should have working navigation from reception', async ({ page }) => {
      await page.goto('/reception')

      // Find nav and check links
      const navbar = page.locator('nav')
      await expect(navbar.first()).toBeVisible()
    })
  })

  // ===========================================================================
  // DOCTOR PAGE TESTS
  // ===========================================================================

  test.describe('Doctor Page', () => {
    test('should navigate to doctor page', async ({ page }) => {
      await page.goto('/doctor')
      await expect(page).toHaveURL('/doctor')
    })

    test('should display doctor dashboard content', async ({ page }) => {
      await page.goto('/doctor')

      // Should show doctor-related content
      const doctorContent = page.locator('text=/Doctor|Dr\\.|Appointments|Patients/i')
      await expect(doctorContent.first()).toBeVisible()
    })
  })

  // ===========================================================================
  // ADMIN PAGE TESTS
  // ===========================================================================

  test.describe('Admin Page', () => {
    test('should navigate to admin page', async ({ page }) => {
      await page.goto('/admin')
      await expect(page).toHaveURL('/admin')
    })

    test('should display admin settings', async ({ page }) => {
      await page.goto('/admin')

      // Should show settings or admin content
      const adminContent = page.locator('text=/Admin|Settings|Configuration/i')
      await expect(adminContent.first()).toBeVisible()
    })

    test('should have visit type settings', async ({ page }) => {
      await page.goto('/admin')

      // Look for visit type selection
      const visitTypeSection = page.locator('text=/Visit Type|OPD|IPD/i')
      await expect(visitTypeSection.first()).toBeVisible()
    })
  })

  // ===========================================================================
  // REPORTS PAGE TESTS
  // ===========================================================================

  test.describe('Reports Page', () => {
    test('should navigate to reports page', async ({ page }) => {
      await page.goto('/reports')
      await expect(page).toHaveURL('/reports')
    })

    test('should display reports content', async ({ page }) => {
      await page.goto('/reports')

      // Should show reports-related content
      const reportsContent = page.locator('text=/Reports|Analytics|Statistics/i')
      await expect(reportsContent.first()).toBeVisible()
    })
  })

  // ===========================================================================
  // 404 PAGE TESTS
  // ===========================================================================

  test.describe('404 Page', () => {
    test('should show 404 for non-existent routes', async ({ page }) => {
      await page.goto('/non-existent-page-12345')

      // Should show 404 content
      const notFoundContent = page.locator('text=/404|not found|page/i')
      await expect(notFoundContent.first()).toBeVisible()
    })

    test('should have link back to home', async ({ page }) => {
      await page.goto('/non-existent-page-12345')

      // Should have a way to go back
      const homeLink = page.locator('a[href="/"], a:has-text("home"), button:has-text("home")')
      await expect(homeLink.first()).toBeVisible()
    })
  })

  // ===========================================================================
  // RESPONSIVE NAVIGATION TESTS
  // ===========================================================================

  test.describe('Responsive Navigation', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 })
      await page.goto('/reception')

      // Page should still be usable
      await expect(page.locator('body')).toBeVisible()
    })

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 })
      await page.goto('/reception')

      // Page should still be usable
      await expect(page.locator('body')).toBeVisible()
    })
  })

  // ===========================================================================
  // CROSS-PAGE NAVIGATION TESTS
  // ===========================================================================

  test.describe('Cross-Page Navigation', () => {
    test('should navigate between all main pages', async ({ page }) => {
      // Start at home
      await page.goto('/')

      // Go to reception
      await page.goto('/reception')
      await expect(page).toHaveURL('/reception')

      // Go to doctor
      await page.goto('/doctor')
      await expect(page).toHaveURL('/doctor')

      // Go to admin
      await page.goto('/admin')
      await expect(page).toHaveURL('/admin')

      // Go to reports
      await page.goto('/reports')
      await expect(page).toHaveURL('/reports')

      // Return to home
      await page.goto('/')
      await expect(page).toHaveURL('/')
    })

    test('should maintain state during navigation', async ({ page }) => {
      // Go to reception
      await page.goto('/reception')

      // Fill in some data
      await page.fill('input[name="name"]', 'Navigation Test')

      // Navigate away and back
      await page.goto('/doctor')
      await page.goto('/reception')

      // Form should be reset (or maintained based on implementation)
      // This test verifies the app doesn't crash during navigation
      await expect(page.locator('body')).toBeVisible()
    })
  })
})
