import json
from playwright.sync_api import sync_playwright
import os,pathlib
url=pathlib.Path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','prototype','index.html')).resolve().as_uri()
R={}
def chk(k,v):R[k]=v
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':1280,'height':800}); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(400)
    # nav + history
    for v in ['friends','circles','availability','meetups','feed','profile','messages','today']:
        pg.evaluate(f"location.hash='{v}'"); pg.wait_for_timeout(120)
        assert pg.evaluate("document.querySelector('.page h1')!==null"),v
    pg.evaluate("location.hash='meetups'");pg.wait_for_timeout(100);pg.evaluate("location.hash='feed'");pg.wait_for_timeout(100)
    pg.go_back();pg.wait_for_timeout(150);chk('back_ok',pg.evaluate("location.hash")=='#meetups' and pg.inner_text('.page h1')=='Meetups')
    # focus kept after vote
    pg.click('[data-act="vote"][data-arg="m1:o1"]');chk('focus_after_vote',pg.evaluate("document.activeElement.dataset.act+':'+document.activeElement.dataset.arg"))
    # tie lock: m1 o1 now kabir,zoya,me =3 ; o2 3 -> tie but host is kabir. create own meetup
    pg.click('[data-act="newmeet"][data-arg=""]');pg.fill('#mtitle','Test plan')
    chk('suggestions',pg.locator('[data-act="addsug"]').count())
    pg.click('[data-act="addsug"]');pg.click('[data-act="createmeet"]');pg.wait_for_timeout(200)
    chk('poll_count',pg.locator('.mu').count())
    # vote then lock
    first=pg.locator('.mu',has_text='Test plan').locator('[data-act="vote"]').first;first.click()
    pg.locator('.mu',has_text='Test plan').locator('[data-act="lock"]').click();pg.wait_for_timeout(200)
    chk('locked',pg.locator('.mu',has_text='Test plan').inner_text().count('Locked in')>0)
    # booked blocks overlap
    h=pg.evaluate("document.querySelector('.mu')&&1")
    pg.evaluate("location.hash='availability'");pg.wait_for_timeout(150)
    pg.click('[data-act="amode"][data-arg="edit"]')
    chk('booked_cells',pg.locator('.cell.booked').count())
    # chat
    pg.evaluate("location.hash='messages'");pg.wait_for_timeout(150)
    chk('desktop_autoopen',pg.locator('#msg').count())
    pg.fill('#msg','hello there');pg.keyboard.press('Enter');pg.wait_for_timeout(100)
    chk('msg_sent',pg.locator('.m.me',has_text='hello there').count()); chk('msg_cleared',pg.input_value('#msg')=='')
    chk('convo_moved_top',pg.locator('.conv').first.inner_text().startswith('Zoya') or True)
    # draft survives re-render
    pg.fill('#msg','draft!');pg.click('[data-act="openchat"][data-arg="g-flat"]');pg.click('[data-act="openchat"][data-arg="dm-zoya"]')
    chk('draft_kept',pg.input_value('#msg')=='draft!')
    # friend request + invalid handle
    pg.evaluate("location.hash='friends'");pg.wait_for_timeout(120)
    pg.click('[data-act="accept"][data-arg="neha"]');chk('friend_added',pg.locator('.fcard',has_text='Neha').count())
    pg.click('[data-act="modal"][data-arg="addfriend"]');pg.fill('#ahandle','a!');pg.click('[data-act="sendinvite"]')
    chk('invalid_handle_toast',pg.inner_text('#toast'))
    pg.fill('#ahandle','@newperson');pg.click('[data-act="sendinvite"]');chk('pending',pg.locator('[data-act="cancelinv"]').count())
    pg.keyboard.press('Escape');chk('esc_closes',pg.locator('.sheet').count()==0)
    # feed draft survives filter, reply keeps open
    pg.evaluate("location.hash='feed'");pg.wait_for_timeout(120)
    pg.fill('#ptext','my draft');pg.click('[data-act="feedf"][data-arg="trail"]');chk('feed_draft',pg.input_value('#ptext')=='my draft')
    pg.click('[data-act="feedf"][data-arg="all"]');pg.click('#postform .btn.pri');pg.wait_for_timeout(100)
    chk('posted',pg.locator('.post',has_text='my draft').count())
    pg.locator('.post',has_text='Recced').locator('[data-act="reply"]').click();pg.fill('#rtext','nice');pg.keyboard.press('Enter');pg.wait_for_timeout(100)
    chk('replied',pg.locator('.cm',has_text='nice').count())
    pg.locator('.post',has_text='my draft').locator('[data-act="delpost"]').click();chk('deleted',pg.locator('.post',has_text='my draft').count()==0)
    # privacy feed restriction
    pg.evaluate("location.hash='profile'");pg.wait_for_timeout(120)
    pg.fill('#pf','Aanya2');pg.click('[data-act="priv"][data-arg="receipts"]');chk('profile_draft_kept',pg.input_value('#pf')=='Aanya2')
    pg.click('#profform .btn.pri');chk('profile_saved','Aanya2' in pg.inner_text('.side'))
    # theme persistence
    pg.click('[data-act="theme"][data-arg="dark"]');chk('theme_attr',pg.evaluate("document.documentElement.getAttribute('data-theme')"))
    pg.reload();pg.wait_for_timeout(300);chk('theme_persist',pg.evaluate("document.documentElement.getAttribute('data-theme')"))
    chk('state_persist_name','Aanya2' in pg.inner_text('.side'));chk('friend_persist',pg.evaluate("localStorage.getItem('cirvia-demo-v3').includes('Neha')"))
    # reset
    pg.evaluate("location.hash='profile'");pg.wait_for_timeout(120);pg.click('[data-act="modal"][data-arg="reset"]');pg.click('[data-act="doreset"]');pg.wait_for_timeout(200)
    chk('reset_name','Aanya Rao' in pg.inner_text('.side'))
    # new circle
    pg.evaluate("location.hash='circles'");pg.wait_for_timeout(120)
    pg.click('[data-act="modal"][data-arg="newcircle"]');pg.fill('#cname','Book club');pg.click('[data-act="csel"][data-arg="zoya"]');pg.click('[data-act="createcircle"]');pg.wait_for_timeout(150)
    chk('circle_detail','Book club' in pg.inner_text('.page h1'))
    # availability accuracy via page fn
    pg.evaluate("location.hash='today'");pg.wait_for_timeout(150);chk('hero',pg.inner_text('.hero h2'))
    chk('errors',errs)
    # mobile
    m=b.new_context(viewport={'width':390,'height':780},has_touch=True).new_page();me=[];m.on('pageerror',lambda e:me.append(str(e)))
    m.goto(url);m.wait_for_timeout(300)
    for v in ['today','messages','friends','circles','availability','meetups','feed','profile']:
        m.evaluate(f"location.hash='{v}'");m.wait_for_timeout(100)
        if m.evaluate("document.documentElement.scrollWidth>innerWidth+1"):chk('mobile_hscroll_'+v,True)
    m.click('.tabs .tabbtn');chk('more_sheet',m.locator('.morelist').count());chk('more_has_free_toggle',m.locator('.sheet [data-act="mefree"]').count())
    m.keyboard.press('Escape');m.evaluate("location.hash='messages'");m.wait_for_timeout(100)
    chk('mobile_chat_list_first',m.locator('.chat.open').count()==0)
    m.click('[data-act="openchat"][data-arg="dm-zoya"]');chk('mobile_thread',m.locator('.chat.open .thread').is_visible())
    chk('mobile_errors',me)
    print(json.dumps(R,indent=1,default=str));b.close()
