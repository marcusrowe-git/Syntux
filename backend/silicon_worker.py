"""Isolated SiliconCompiler worker invoked by Syntux Node.js (local prototype)."""
import json
import pathlib
import sys
import traceback

workdir = pathlib.Path(sys.argv[1]).resolve()
result_file = workdir / 'result.json'
try:
    from siliconcompiler import ASIC, Design
    from siliconcompiler.targets import skywater130_demo

    params = json.loads((workdir / 'input.json').read_text())
    top = params['top_module']
    design = Design('syntux_design')
    design.set_topmodule(top, fileset='rtl')
    design.add_file(str(workdir / 'design.v'), fileset='rtl')
    design.add_file(str(workdir / 'constraints.sdc'), fileset='sdc')
    project = ASIC(design)
    project.add_fileset(['rtl', 'sdc'])
    skywater130_demo(project)
    # Deliberately local: remote requires an explicitly configured service.
    project.run()
    project.summary()
    # No project.show(): graphical layout viewers should not run in an API worker.
    result = {
        'status': 'completed',
        'flow': 'skywater130_demo',
        'top_module': top,
        'message': 'SiliconCompiler flow completed. Inspect full tool reports for area/timing; no unverified numbers are reported.',
        'metrics': None
    }
except Exception as exc:
    traceback.print_exc(file=sys.stderr)
    result = {'status': 'failed', 'error': str(exc)[:1500]}
result_file.write_text(json.dumps(result))
