"""Live permission regression test after lovable auth-session.

Pass another existing administrator's ID with --target; use --admin
only when the signed-in session belongs to an administrator.
"""
import argparse
import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

async def verify(target, admin):
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto('http://localhost:8080/')
        result = await page.evaluate('''async (target) => {
            const { supabase } = await import('/src/integrations/supabase/client.ts');
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Signed-in session required');
            const own = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
            const other = await supabase.rpc('has_role', { _user_id: target, _role: 'admin' });
            const roles = await supabase.from('user_roles').select('role').eq('user_id', target);
            return { own: own.data, other: other.data, roleCount: roles.data?.length,
                failed: Boolean(own.error || other.error || roles.error) };
        }''', target)
        assert not result['failed'], 'Permission checks returned an unexpected error'
        assert result['own'] is admin, 'Self role check changed access'
        assert result['other'] is admin, 'Another account role leaked or admin access broke'
        assert (result['roleCount'] > 0) is admin, 'Role row protection changed'
        visitor = await browser.new_context()
        public_page = await visitor.new_page()
        await public_page.goto('http://localhost:8080/')
        denied = await public_page.evaluate('''async (target) => {
            const { supabase } = await import('/src/integrations/supabase/client.ts');
            const result = await supabase.rpc('has_role', { _user_id: target, _role: 'admin' });
            return Boolean(result.error) && result.data !== true;
        }''', target)
        assert denied, 'Visitors can consult administrator roles'
        print('Passed: self check, other account protection, role rows, visitor denial.')
        await browser.close()

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--target', required=True)
    parser.add_argument('--admin', action='store_true')
    args = parser.parse_args()
    asyncio.run(verify(args.target, args.admin))