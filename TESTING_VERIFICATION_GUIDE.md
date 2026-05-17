# 🧪 Testing & Verification Guide

## ✅ Verification Checklist

Run through these tests to confirm everything is working:

---

## Test 1: API Endpoints Exist

### Test the `/api/sections/` endpoints:

```bash
# In terminal or browser console:

# Test Hero endpoint
curl http://localhost:3000/api/sections/hero

# Test About endpoint  
curl http://localhost:3000/api/sections/about

# Test Services endpoint
curl http://localhost:3000/api/sections/services

# Test Projects endpoint
curl http://localhost:3000/api/sections/projects

# Test Skills endpoint
curl http://localhost:3000/api/sections/skills

# Test Certificates endpoint
curl http://localhost:3000/api/sections/certificates

# Test Testimonials endpoint
curl http://localhost:3000/api/sections/testimonials

# Test Footer endpoint
curl http://localhost:3000/api/sections/footer
```

### Expected Result:
```
HTTP/1.1 200 OK
Cache-Control: no-store, no-cache, must-revalidate, max-age=0
Pragma: no-cache
Expires: 0

{
  "data": [...]  // Fresh data from database
}
```

---

## Test 2: Verify NO CACHING

### In Browser DevTools:

1. **Open DevTools** (F12)
2. **Go to Network tab**
3. **Make Multiple Requests:**
   ```javascript
   // Paste in Console - Run 3 times:
   fetch('/api/sections/hero?t=' + Date.now())
     .then(r => r.json())
     .then(d => console.log(d))
   ```

### What to Look For:
```
Request 1: /api/sections/hero?t=1716012345678
Request 2: /api/sections/hero?t=1716012346789
Request 3: /api/sections/hero?t=1716012347890

Header Check:
✓ Cache-Control: no-store, no-cache, must-revalidate, max-age=0
✓ Pragma: no-cache
✓ Expires: 0

Status: 200 OK (three times = not cached!) ✓
Size: X B from server (not from cache!) ✓
```

---

## Test 3: Real-Time Update Test (MAIN TEST)

This is the critical test - verify instant updates:

### Setup:
1. **Open Admin Dashboard** in Tab 1
2. **Open Portfolio** in Tab 2
3. **Arrange windows side-by-side**

### Test Steps:

#### 3.1: Services Update Test

**Admin Tab:**
1. Navigate to Services section in dashboard
2. Click Edit on any service
3. Change the **Title** to something unique
   - Example: "Web Development" → "Super Web Dev 2025"
4. Change **Price** to something unique
   - Example: "$5000" → "$7777"
5. Scroll down and click **Save**
6. Verify: "Successfully saved ✓" message appears

**User Tab (Same Time):**
1. Look at Services Section
2. WATCH FOR THE UPDATE
3. **Within 0-1 seconds** you should see:
   - Title changed to "Super Web Dev 2025"
   - Price changed to "$7777"

**Result:**
- ✅ Update appears instantly
- ✅ Both title and price updated
- ⏱️ Time elapsed: < 1 second

---

#### 3.2: Projects Update Test

**Admin Tab:**
1. Go to Projects section
2. Click Edit on any project
3. Change the **Title** to something unique
   - Example: "AI Assistant" → "AI Assistant 2025"
4. Click Save

**User Tab:**
1. Look at Projects Section
2. See "AI Assistant 2025" appear instantly

**Result:**
- ✅ Project title updated in real-time
- ⏱️ Time: < 1 second

---

#### 3.3: Skills Update Test

**Admin Tab:**
1. Go to Skills section
2. Add a new skill OR edit existing
3. Change skill name or level
4. Click Save

**User Tab:**
1. Look at Skills Section
2. See the change instantly

**Result:**
- ✅ Skills updated in real-time
- ⏱️ Time: < 1 second

---

## Test 4: Browser Cache Verification

### Verify Browser Isn't Caching:

1. **Open DevTools** (F12)
2. **Network Tab**
3. **Disable Cache:**
   - Right-click on Network tab
   - Select "Disable Cache"

4. **Make Request:**
   ```javascript
   fetch('/api/sections/hero')
     .then(r => r.json())
     .then(d => console.log(d))
   ```

5. **Check Response Headers:**
   - Should see: `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`
   - Should see: `Pragma: no-cache`
   - Should see: `Expires: 0`

### Result:
```
✓ Every request goes to server (not from browser cache)
✓ Header prevents all caching mechanisms
✓ Browser must fetch fresh data every time
```

---

## Test 5: Database Reflects Changes

### Verify Database Updated:

1. **Admin saves a change**
2. **User sees change immediately**
3. **Verify database actually changed:**

```bash
# In terminal (if using database CLI):
SELECT * FROM services WHERE id = 'svc_123';
# Should show the updated data

# OR use your database tool
# Navigate to the services table
# Find the record you just edited
# Verify the title/price/data changed
```

### Result:
```
✓ Database has the new data
✓ Not just cached in memory
✓ Truly persistent change
```

---

## Test 6: Load Testing

### Multiple Sections Updating:

1. **Open 3+ tabs** with Portfolio
2. **Admin updates multiple sections:**
   - Update Services
   - Update Projects  
   - Update Skills
3. **Watch all tabs**
4. **All should update within 0-1 second**

### Result:
```
✓ All sections update independently
✓ No global delay
✓ Parallel updates work
```

---

## Test 7: Manual Refresh Test

### Test the refresh() function:

1. **Open a component with hook in DevTools**
2. **Open Console**
3. **Code to test:**

```javascript
// Step 1: Get initial data
fetch('/api/sections/hero')
  .then(r => r.json())
  .then(d => {
    console.log('Initial:', d);
    return d;
  })
  .then(() => {
    // Step 2: Make a change in Admin panel
    alert('Now go update something in Admin, then click OK');
  })
  .then(() => {
    // Step 3: Fetch again
    return fetch('/api/sections/hero?t=' + Date.now())
      .then(r => r.json())
      .then(d => console.log('After Update:', d));
  });
```

### Result:
```
✓ Manual refresh fetches fresh data
✓ Shows updated values from database
✓ Timestamp prevents any caching
```

---

## Test 8: Error Handling

### Test Error States:

1. **Stop your database** (if possible for testing)
2. **Try to fetch:**
   ```javascript
   fetch('/api/sections/hero')
   ```

3. **Should get:**
   ```
   ✓ Error response from server
   ✓ Hook catches error
   ✓ Component shows error message
   ✓ User doesn't see blank page
   ```

4. **Restart database**
5. **Should automatically recover**

### Result:
```
✓ Graceful error handling
✓ User sees helpful message
✓ No silent failures
```

---

## Test 9: Performance Check

### Measure Response Time:

```javascript
// In console:
console.time('API Request');
fetch('/api/sections/hero?t=' + Date.now())
  .then(r => r.json())
  .then(d => {
    console.timeEnd('API Request');
    console.log('Response:', d);
  });
```

### Expected Results:
```
API Request: 50-200ms (depending on network/server)
✓ Fast response
✓ Sub-second updates
✓ Good user experience
```

---

## Test 10: Production Readiness Checklist

```
✅ All 8 endpoints created and working
✅ All 8 hooks created and error-free
✅ Zero caching (revalidate = 0)
✅ Cache-busting headers present
✅ Timestamp parameters in URLs
✅ Real-time updates verified (0-1 second)
✅ Database changes reflected instantly
✅ Error handling works
✅ Manual refresh works
✅ No TypeScript errors
```

---

## Troubleshooting Tests

### Issue: "Still seeing old data"

**Test 1: Clear browser cache**
```javascript
// Open DevTools Console and run:
// Then reload the page
```

**Test 2: Check Network Tab**
- Is the request actually going to `/api/sections/...`?
- Or is it going to old endpoint?

**Test 3: Verify Admin save worked**
- Did Admin panel show "Success ✓"?
- Check database directly

**Test 4: Hard refresh**
- Windows: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`

---

### Issue: "Getting error 500 from API"

**Possible Causes:**
1. Database connection issue
2. Missing environment variables
3. Syntax error in route.ts

**Solutions:**
```bash
# Check server logs for errors
npm run dev  # Watch terminal for errors

# Check database connection
# Verify .env variables set

# Verify route.ts syntax
# Check for any import errors
```

---

### Issue: "Hook returns null/undefined"

**Possible Causes:**
1. Endpoint not returning data
2. Data transform issue
3. Network error

**Solutions:**
```javascript
// Test directly in console:
fetch('/api/sections/hero')
  .then(r => r.json())
  .then(d => console.log(d))

// Does it return valid JSON?
// Does it have the expected structure?
```

---

## Quick Test Script

Copy and paste this in browser console to run all tests:

```javascript
// Quick Test Script
async function testAllEndpoints() {
  const endpoints = [
    'hero', 'about', 'projects', 'services', 
    'skills', 'certificates', 'testimonials', 'footer'
  ];
  
  console.log('🧪 Testing All Endpoints...\n');
  
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(`/api/sections/${endpoint}?t=${Date.now()}`);
      const data = await res.json();
      
      console.log(`✅ ${endpoint}`);
      console.log(`   Status: ${res.status}`);
      console.log(`   Cache-Control: ${res.headers.get('Cache-Control')}`);
      console.log(`   Data: ${Array.isArray(data) ? data.length + ' items' : 'object'}\n`);
    } catch (error) {
      console.log(`❌ ${endpoint}: ${error.message}\n`);
    }
  }
  
  console.log('🎉 Test Complete!');
}

testAllEndpoints();
```

**Expected Output:**
```
✅ hero
   Status: 200
   Cache-Control: no-store, no-cache, must-revalidate, max-age=0
   Data: object

✅ about
   Status: 200
   Cache-Control: no-store, no-cache, must-revalidate, max-age=0
   Data: object

✅ projects
   Status: 200
   Cache-Control: no-store, no-cache, must-revalidate, max-age=0
   Data: 5 items

... (continues for all endpoints)

🎉 Test Complete!
```

---

## Success Criteria

Your setup is working correctly when:

1. ✅ All endpoints return 200 OK
2. ✅ All responses have NO-CACHE headers
3. ✅ Admin changes appear in < 1 second on user panel
4. ✅ Multiple tabs show same data instantly
5. ✅ Database reflects changes immediately
6. ✅ Manual refresh works
7. ✅ Error messages display gracefully
8. ✅ No TypeScript errors in console
9. ✅ Network tab shows correct endpoints
10. ✅ Response times < 200ms

---

## Final Verification

When all tests pass:

```
✅ Real-time updates: WORKING
✅ Zero caching: WORKING
✅ Individual sections: WORKING
✅ Database-driven: WORKING
✅ Error handling: WORKING
✅ Performance: WORKING

🚀 YOUR PORTFOLIO IS PRODUCTION READY!
```

---

**Next Steps:**
1. Run through all tests
2. Verify everything passes
3. Update your components to use new hooks
4. Deploy with confidence!

---

**Last Updated: May 17, 2026**
